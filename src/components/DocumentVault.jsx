import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Building2,
  Eye,
  FileKey2,
  LoaderCircle,
  LockKeyhole,
  Send,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { sound } from "../utils/sound";
import { trackEvent } from "../utils/analytics";

const manifestUrl = "/vault/manifest.json";
const base64Bytes = (value) =>
  Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

async function deriveKey(password, kdf) {
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: base64Bytes(kdf.salt),
      iterations: kdf.iterations,
      hash: kdf.hash,
    },
    passwordKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
}

export default function DocumentVault({ isOpen, onClose }) {
  const [mode, setMode] = useState("password");
  const [manifest, setManifest] = useState(null);
  const [manifestError, setManifestError] = useState("");
  const [password, setPassword] = useState("");
  const [vaultKey, setVaultKey] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [request, setRequest] = useState({
    name: "",
    company: "",
    email: "",
    note: "",
  });
  const [requestStatus, setRequestStatus] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;
    fetch(manifestUrl, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) =>
        data?.kdf && Array.isArray(data.documents) && data.metadata
          ? setManifest(data)
          : Promise.reject()
      )
      .catch(() =>
        setManifestError(
          "Password access is not configured yet. Create or regenerate the encrypted vault first."
        )
      );
    return undefined;
  }, [isOpen]);

  const unlock = async () => {
    if (!password) {
      setError("Enter the password provided by Govind.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const key = await deriveKey(password, manifest.kdf);
      const metadata = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: base64Bytes(manifest.metadata.iv) },
        key,
        base64Bytes(manifest.metadata.data)
      );
      const names = JSON.parse(new TextDecoder().decode(metadata));
      if (!Array.isArray(names.documents)) throw new Error("Invalid vault");
      const namesById = new Map(
        names.documents.map((document) => [document.id, document])
      );
      setDocuments(
        manifest.documents
          .map((document) => ({ ...document, ...namesById.get(document.id) }))
          .filter((document) => document.name)
      );
      setVaultKey(key);
      sound.playSuccess();
    } catch {
      setError("Unable to unlock the vault. Check the password and try again.");
    } finally {
      setBusy(false);
    }
  };

  const view = async (document) => {
    const preview = window.open("", "_blank");
    if (!preview) {
      setError(
        "Your browser blocked the preview. Allow pop-ups and try again."
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/vault/${document.file}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Missing document");
      const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: base64Bytes(document.iv) },
        vaultKey,
        await response.arrayBuffer()
      );
      const url = URL.createObjectURL(
        new Blob([decrypted], {
          type: document.type || "application/octet-stream",
        })
      );
      preview.location.href = url;
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      preview.close();
      setError("Unable to open this document. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    setRequestStatus("");
    if (
      !import.meta.env.VITE_WEB3FORMS_KEY ||
      import.meta.env.VITE_WEB3FORMS_KEY === "your_access_key_here"
    ) {
      setRequestStatus(
        "Request email is not configured yet. Please contact Govind directly."
      );
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: import.meta.env.VITE_WEB3FORMS_KEY,
          subject: "Document vault access request",
          from_name: request.name,
          email: request.email,
          message: `Document access request\n\nName: ${request.name}\nCompany: ${request.company}\nEmail: ${request.email}\nNote: ${request.note || "Not provided"}`,
        }),
      });
      const result = await response.json();
      if (!result.success) throw new Error("Request failed");
      setRequestStatus(
        "Request sent. Govind will review it before sharing any access password."
      );
      trackEvent("document_vault_request", { status: "sent" });
      setRequest({ name: "", company: "", email: "", note: "" });
      sound.playSuccess();
    } catch {
      setRequestStatus(
        "Could not send the request. Please contact Govind directly."
      );
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border-strong)] bg-surface-elevated py-2.5 px-3 font-mono text-base sm:text-sm text-text placeholder:text-dimmed outline-none focus:border-accent";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto"
        >
          <motion.section
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(event) => event.stopPropagation()}
            data-lenis-prevent
            className="relative w-full max-w-lg my-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--modal-bg)] p-5 sm:p-7 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vault-title"
          >
            <button
              onClick={onClose}
              type="button"
              className="absolute top-4 right-4 p-2 rounded-full bg-surface-elevated border border-[var(--border)] text-muted hover:text-text"
              aria-label="Close document vault"
            >
              <X size={16} />
            </button>

            <div className="w-11 h-11 mb-4 rounded-2xl bg-accent-soft border border-accent/30 text-accent flex items-center justify-center">
              <FileKey2 size={21} />
            </div>

            <h2 id="vault-title" className="font-syne text-xl font-bold text-text">
              Secure Document Vault
            </h2>
            <p className="mt-1.5 font-body text-sm leading-relaxed text-muted">
              Request access for approval, or unlock documents with a password
              provided by Govind.
            </p>

            <div className="mt-5 grid grid-cols-2 rounded-xl border border-[var(--border)] bg-surface-elevated p-1 gap-1">
              <button
                type="button"
                onClick={() => setMode("request")}
                className={`rounded-lg py-2 font-mono text-xs transition-colors ${
                  mode === "request"
                    ? "cta-primary font-bold"
                    : "text-muted hover:text-text"
                }`}
              >
                Request Access
              </button>
              <button
                type="button"
                onClick={() => setMode("password")}
                className={`rounded-lg py-2 font-mono text-xs transition-colors ${
                  mode === "password"
                    ? "cta-primary font-bold"
                    : "text-muted hover:text-text"
                }`}
              >
                Use Password
              </button>
            </div>

            {mode === "request" ? (
              <form onSubmit={submitRequest} className="mt-5 space-y-3">
                <p className="font-body text-xs text-muted">
                  Documents stay locked until Govind reviews your request and
                  shares an access password.
                </p>
                <label className="block">
                  <span className="font-mono text-[0.66rem] uppercase tracking-wider text-accent font-semibold">
                    Your name
                  </span>
                  <div className="relative mt-1">
                    <UserRound
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-dimmed"
                    />
                    <input
                      required
                      value={request.name}
                      onChange={(event) =>
                        setRequest({ ...request, name: event.target.value })
                      }
                      className={`${inputClass} pl-9`}
                      placeholder="Your full name"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="font-mono text-[0.66rem] uppercase tracking-wider text-accent font-semibold">
                    Company
                  </span>
                  <div className="relative mt-1">
                    <Building2
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-dimmed"
                    />
                    <input
                      required
                      value={request.company}
                      onChange={(event) =>
                        setRequest({ ...request, company: event.target.value })
                      }
                      className={`${inputClass} pl-9`}
                      placeholder="Company name"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="font-mono text-[0.66rem] uppercase tracking-wider text-accent font-semibold">
                    Work email
                  </span>
                  <input
                    required
                    type="email"
                    value={request.email}
                    onChange={(event) =>
                      setRequest({ ...request, email: event.target.value })
                    }
                    className={`${inputClass} mt-1`}
                    placeholder="name@company.com"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[0.66rem] uppercase tracking-wider text-accent font-semibold">
                    Message (optional)
                  </span>
                  <textarea
                    value={request.note}
                    onChange={(event) =>
                      setRequest({ ...request, note: event.target.value })
                    }
                    className={`${inputClass} mt-1 min-h-20 resize-y`}
                    placeholder="Which documents are needed?"
                  />
                </label>
                <button
                  disabled={busy}
                  type="submit"
                  className="w-full rounded-xl cta-primary py-3 font-mono text-xs uppercase font-bold disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {busy ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Send size={15} />
                  )}
                  Send Request
                </button>
                {requestStatus && (
                  <p className="rounded-xl border border-accent-secondary/30 bg-accent-secondary/10 p-3 font-body text-xs text-text">
                    {requestStatus}
                  </p>
                )}
              </form>
            ) : (
              <div className="mt-5">
                {!vaultKey && manifest && (
                  <>
                    <label className="block">
                      <span className="font-mono text-[0.66rem] uppercase tracking-wider text-accent font-semibold">
                        Access password
                      </span>
                      <div className="relative mt-2">
                        <LockKeyhole
                          size={15}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-dimmed"
                        />
                        <input
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          onKeyDown={(event) =>
                            event.key === "Enter" && unlock()
                          }
                          type="password"
                          autoComplete="off"
                          placeholder="Enter password"
                          className={`${inputClass} pl-10`}
                        />
                      </div>
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={unlock}
                      className="w-full mt-3 rounded-xl cta-primary py-3 font-mono text-xs uppercase font-bold disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {busy ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <LockKeyhole size={15} />
                      )}
                      Unlock Documents
                    </button>
                    <p className="mt-3 text-center font-mono text-[0.66rem] text-dimmed">
                      Document names remain encrypted until unlocked.
                    </p>
                  </>
                )}

                {error && (
                  <p className="mt-4 flex gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 font-body text-xs text-rose-500">
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                  </p>
                )}

                {manifestError && (
                  <p className="mt-4 flex gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 font-body text-xs text-rose-500">
                    <AlertCircle size={16} className="shrink-0" />
                    {manifestError}
                  </p>
                )}

                {!manifest && !manifestError && (
                  <div className="py-10 flex justify-center">
                    <LoaderCircle className="animate-spin text-accent" />
                  </div>
                )}

                {vaultKey && (
                  <div className="mt-4 space-y-2">
                    {documents.map((document) => (
                      <button
                        key={document.id}
                        type="button"
                        disabled={busy}
                        onClick={() => view(document)}
                        className="w-full p-3 rounded-xl border border-[var(--border)] bg-surface-elevated hover:border-accent/50 disabled:opacity-60 flex items-center justify-between gap-3 text-left"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-syne text-sm font-bold text-text">
                            {document.name}
                          </span>
                          <span className="font-mono text-[0.62rem] text-dimmed">
                            Click to decrypt &amp; preview
                          </span>
                        </span>
                        {busy ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin text-accent shrink-0"
                          />
                        ) : (
                          <Eye size={17} className="text-accent shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <p className="mt-5 flex gap-2 text-xs leading-relaxed text-dimmed">
              <ShieldCheck
                size={15}
                className="shrink-0 text-accent-secondary mt-0.5"
              />
              Approved access should be used only for recruitment verification.
            </p>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
