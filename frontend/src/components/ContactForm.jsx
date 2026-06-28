import { useRef, useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import emailjs from "@emailjs/browser";

export default function ContactForm() {
  const formRef = useRef();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Името е задължително";
    if (!formData.email.trim()) newErrors.email = "Имейлът е задължителен";
    if (!formData.message.trim()) newErrors.message = "Съобщението е задължително";

    return newErrors;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendEmail = (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    emailjs
      .send(
        "service_jdd4nho",
        "template_x3b0ota",
        formData,
        "ja1bbPs5Bn2_lB4PL"
      )
      .then(() => {
        setSuccess(true);
        setFormData({ name: "", email: "", message: "" });
      })
      .catch(() => {
        setSuccess(false);
      })
      .finally(() => setLoading(false));
  };

  return (
    <form className="contact-form" ref={formRef} onSubmit={sendEmail}>

      <div className="form-group">
        <input
          type="text"
          name="name"
          placeholder="Име"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <span className="error">{errors.name}</span>}
      </div>

      <div className="form-group">
        <input
          type="email"
          name="email"
          placeholder="Имейл"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <span className="error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <textarea
          name="message"
          placeholder="Съобщение"
          rows="5"
          value={formData.message}
          onChange={handleChange}
        />
        {errors.message && <span className="error">{errors.message}</span>}
      </div>

      <button type="submit" className="submit-btn" disabled={loading}>
        <FaPaperPlane />
        {loading ? "Изпращане..." : "Изпрати"}
      </button>

      {success && (
        <p className="success-msg">Съобщението е изпратено успешно!</p>
      )}

    </form>
  );
}