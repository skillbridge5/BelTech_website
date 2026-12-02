// @ts-ignore
import { Hospital, CheckCircle, Users, Clock, Pill, HeartPulse } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import hos from "./../assets/in/hospital.jpg";
import PageIntro from "../components/PageIntro";

const IndustryHealthcare = () => {
  const outcomes = [
    { num: "01", title: "Patient records", desc: "Electronic medical records for Ethiopian hospitals and clinics." },
    { num: "02", title: "Pharmacy stock", desc: "Medicine inventory and expiry tracking with auto-reorder." },
    { num: "03", title: "ETB billing", desc: "Patient billing in Ethiopian birr with insurance tracking." },
  ];

  const features = [
    { icon: Hospital, title: "Patient Management", desc: "EMR and patient history for hospitals and clinics." },
    { icon: Pill, title: "Pharmacy Stock", desc: "Track medicine inventory, expiry dates, and auto-reorder." },
    { icon: Users, title: "Appointment Scheduling", desc: "Book and manage patient appointments across departments." },
    { icon: Clock, title: "Integrated Billing", desc: "Billing and accounting in Ethiopian birr." },
    { icon: HeartPulse, title: "ERPNext Healthcare", desc: "Healthcare modules for clinics, hospitals, and pharmacies." },
    { icon: CheckCircle, title: "Regulatory Compliance", desc: "Ethiopian Ministry of Health reporting requirements." },
  ];

  const tiers = [
    { label: "Clinic-ready", title: "Odoo Accounting (ETB)", desc: "Patient billing in Ethiopian birr." },
    { label: "Pharmacy-synced", title: "Odoo Inventory", desc: "Medicine stock and expiry tracking." },
    { label: "Care-ready", title: "ERPNext Healthcare", desc: "Healthcare modules for Ethiopian providers." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image={hos}
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Healthcare ERP for hospitals & clinics"
      >
        Less paper. More patient care. Manage patients, appointments, pharmacy stock, and billing in one system.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-blue-50 rounded-full mb-4">
                Addis Ababa · Adama · Bahir Dar · Clinics
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian healthcare
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Black Lion Hospital to private clinics across Ethiopia, BelTech implements Odoo and ERPNext for healthcare providers. Manage patient records, pharmacy stock, appointments, and billing — all in Ethiopian birr with Ministry of Health compliance support.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {outcomes.map((item) => (
                <div key={item.num} className="px-4">
                  <div className="flex items-start gap-3 mb-4">
                    <span className="text-2xl font-bold text-[#0078B7]">{item.num}</span>
                    <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Operational capabilities</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian clinics and hospitals</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0078B7]/10 flex items-center justify-center mb-5">
                  <feature.icon className="w-5 h-5 text-[#0078B7]" />
                </div>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{feature.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for healthcare</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian clinics and hospitals</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.title} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:border-[#0078B7]/30 transition-colors">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#0078B7] bg-blue-50 rounded mb-3 uppercase tracking-wider">
                  {tier.label}
                </span>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{tier.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="relative py-16 text-white"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}></div>
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(to right, #0078B7, #005C8A)", opacity: 0.6 }}></div>
        <div className="site-shell relative z-10 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your healthcare project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for hospitals, clinics, and pharmacies across Ethiopia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8 py-3 text-base bg-white text-[#0078B7] font-semibold hover:bg-[#f7f8fa] transition-all" asChild>
              <a href="/contact">Request a Consultation</a>
            </Button>
            <Button size="lg" className="px-8 py-3 text-base border border-white/20 text-white hover:bg-white/10 transition-all" asChild>
              <a href="/industries">View All Industries</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default IndustryHealthcare;
