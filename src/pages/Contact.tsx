import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import toast, { Toaster } from "react-hot-toast";
import contactHero from "./../assets/contactHero.png";
import above_the_footer from "./../assets/above_the_footer.jpg";
// @ts-ignore
import { Dot } from "lucide-react";
import { submitContact, getErrorMessage } from "../api/client";
import { motion } from "framer-motion";
import PageIntro from "../components/PageIntro";

const Contact = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    organization: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Now all backend-required fields are checked
    const requiredFields = ["firstName", "lastName", "email", "phone", "organization", "message"] as const;
    const newErrors: Record<string, string> = {};

    requiredFields.forEach((field) => {
      if (!formData[field]) {
        newErrors[field] = "This field is required";
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const payload = {
          name: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          organization: formData.organization,
          message: formData.message,
        };

        await submitContact(payload);

        toast.success(
          "Your message is sent successfully! We will get back to you as soon as possible.",
          {
            style: {
              background: "#0078B7",
              color: "#ffffff",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              borderRadius: "8px",
            },
          }
        );

        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          organization: "",
          message: "",
        });
      } catch (err) {
        toast.error(getErrorMessage(err, "Failed to send message"), {
          style: { background: "#D82727", color: "#ffffff" },
        });
      }
    } else {
      toast.error("Please fill all the required fields", {
        style: { background: "#D82727", color: "#ffffff" },
      });
    }
  };

  return (
    <div className="font-sans antialiased bg-[#f7f8fa] text-gray-900">
      <Toaster position="top-right" />

      <PageIntro image={contactHero} title="Talk with the BelTech team.">
        Want to discuss a project, corporate ERP training, or ask a question? We set up ERP, train your team, and build the software around your operations.
      </PageIntro>

      {/* Contact Form Section */}
      <section className="py-16">
        <div className="site-shell grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          {/* Left Info */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-center"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Let's talk</h2>
            <div className="space-y-6">
              {/* Location */}
              <div className="flex items-center space-x-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#0078B7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div className="flex items-center gap-0.4">
                  <Dot className="h-8 w-8 text-black" />
                  <p className="font-semibold">Bole Sub-City, Cameroon St., Addis Ababa, Ethiopia</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center space-x-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#0078B7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-0.4">
                    <Dot className="h-8 w-8 text-black" />
                    <a href="tel:+251955935455" className="font-semibold hover:text-[#0078B7]">+251 955 935 455</a>
                  </div>
                  <div className="flex items-center gap-0.4">
                    <Dot className="h-8 w-8 text-black" />
                    <a href="tel:+251932058398" className="font-semibold hover:text-[#0078B7]">+251 932 058 398</a>
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-center space-x-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[#0078B7]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-0.4">
                    <Dot className="h-8 w-8 text-black" />
                    <a href="mailto:beltechsolns@gmail.com" className="font-semibold hover:text-[#0078B7]">beltechsolns@gmail.com</a>
                  </div>
                  <div className="flex items-center gap-0.4">
                    <Dot className="h-8 w-8 text-black" />
                    <a href="mailto:sales@beltechsolns.et" className="text-sm text-gray-600 hover:text-[#0078B7]">sales@beltechsolns.et</a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right side: FORM */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="w-full flex justify-center"
          >
            <form
              className="w-full space-y-6"
              onSubmit={handleSubmit}
              data-analytics-form="contact_form"
            >
              <p className="text-gray-600 mb-6">
                Questions, comments, or suggestions? Simply fill in the form and we'll be in touch shortly.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  type="text"
                  placeholder="First Name*"
                  className={`w-full py-3 px-4 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-[#0078B7] focus:ring-2 focus:ring-[#0078B7]/50 ${errors.firstName ? "border-red-500" : ""}`}
                />
                <Input
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  type="text"
                  placeholder="Last Name*"
                  className={`w-full py-3 px-4 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-[#0078B7] focus:ring-2 focus:ring-[#0078B7]/50 ${errors.lastName ? "border-red-500" : ""}`}
                />
              </div>

              <Input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                placeholder="Email*"
                className={`w-full py-3 px-4 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-[#0078B7] focus:ring-2 focus:ring-[#0078B7]/50 ${errors.email ? "border-red-500" : ""}`}
              />

              <Input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                type="tel"
                placeholder="Phone Number*"
                className={`w-full py-3 px-4 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-[#0078B7] focus:ring-2 focus:ring-[#0078B7]/50 ${errors.phone ? "border-red-500" : ""}`}
              />

              <Input
                name="organization"
                value={formData.organization}
                onChange={handleChange}
                type="text"
                placeholder="Organization*"
                className={`w-full py-3 px-4 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-[#0078B7] focus:ring-2 focus:ring-[#0078B7]/50 ${errors.organization ? "border-red-500" : ""}`}
              />

              <Textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your message*..."
                className={`w-full py-3 px-4 border border-gray-300 rounded-lg bg-gray-50 focus:bg-white focus:border-[#0078B7] focus:ring-2 focus:ring-[#0078B7]/50 min-h-[150px] ${errors.message ? "border-red-500" : ""}`}
              />

              <Button type="submit" className="w-full bg-[#0078B7] text-white py-3 px-6 rounded-lg font-bold hover:bg-[#005C8A] transition-colors">
                Send Message
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Footer Banner */}
      <section
        className="relative py-10 text-white"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}></div>
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(to right, #0078B7, #005C8A)", opacity: 0.5 }}></div>
        <div className="site-shell relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Let's discuss your project.</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Based in Addis Ababa, BelTech helps businesses put ERP, corporate training, automation, and custom software into daily operations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="px-8 py-3 text-lg transition-all duration-200 hover:scale-105 bg-[#0078B7] text-white"
              asChild
            >
              <a href="/solutions">
              View Success Stories
              </a>
            </Button>
          </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
