const WHATSAPP_NUMBER = "917067624564";
const WHATSAPP_DEFAULT_TEXT =
  "Hi Govind, I reviewed your portfolio and would like to discuss a Software Engineer / AI + Java Full Stack opportunity.";

export const profile = {
  name: "Govind Dangi",
  title: "AI + Java Full Stack Developer",
  email: "govinddangi585@gmail.com",
  phoneDisplay: "+91-7067624564",
  phoneHref: "tel:+917067624564",
  whatsappHref: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    WHATSAPP_DEFAULT_TEXT
  )}`,
  resumeHref: "/Govind_Dangi_Resume.pdf",
  githubHref: "https://github.com/govinddangi4564",
  linkedinHref: "https://www.linkedin.com/in/govinddangi4564/",
  threadsHref: "https://www.threads.net/@govind_dangiii",
  // Set VITE_CAL_LINK in .env / Vercel (e.g., https://cal.com/your-handle/15min) to enable direct calendar booking
  bookingUrl: (import.meta.env.VITE_CAL_LINK || "").trim(),
  hrFacts: [
    { label: "Graduation", value: "B.Tech CSE · 2027", detail: "PIEMR, Indore · CGPA 7.13" },
    { label: "Location", value: "Indore, India", detail: "IST · UTC+5:30" },
    { label: "Availability", value: "Open to Roles", detail: "Internships & SDE-1" },
    { label: "Primary Track", value: "AI + Java Full Stack", detail: "Spring Boot · React · Gemini" },
  ],
};
