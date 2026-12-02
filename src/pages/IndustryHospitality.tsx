// @ts-ignore
import { Bed, CheckCircle, Users, Clock, CreditCard, Store } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryHospitality = () => {
  const outcomes = [
    { num: "01", title: "Front desk & rooms", desc: "Check-in, room availability, and housekeeping for Ethiopian hotels." },
    { num: "02", title: "ETB billing", desc: "Hotel folios, advance payments, and invoices in Ethiopian birr." },
    { num: "03", title: "Multi-property", desc: "Manage multiple hotels and lodges from one Addis Ababa dashboard." },
  ];

  const features = [
    { icon: Bed, title: "Front Desk & Rooms", desc: "Check-in, room availability, and housekeeping for hotels." },
    { icon: Users, title: "Restaurant & Room Service", desc: "Manage restaurant orders and guest billing." },
    { icon: Clock, title: "Daily Reports", desc: "Occupancy, revenue, and housekeeping reports." },
    { icon: CreditCard, title: "Integrated Billing", desc: "Hotel billing in Ethiopian birr with folios." },
    { icon: Store, title: "Multi-Property", desc: "Manage multiple hotel properties from one dashboard." },
    { icon: CheckCircle, title: "Tourism Compliance", desc: "Ethiopian tourism reporting and tax support." },
  ];

  const tiers = [
    { label: "Hotel-ready", title: "Odoo Point of Sale", desc: "Restaurant and room-service billing." },
    { label: "Accounting-synced", title: "Odoo Accounting (ETB)", desc: "Hotel billing and folios in Ethiopian birr." },
    { label: "Property-aligned", title: "Odoo Multi-Company", desc: "Multiple hotel properties from one dashboard." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="ERP for hospitality & hotels"
      >
        Deliver seamless guest experiences. Manage front desk, housekeeping, restaurant orders, and billing in one system.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-blue-50 rounded-full mb-4">
                Bole Road · Lalibela · Gondar hotels
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian hospitality
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Bole Road hotels to lodges in Lalibela and Gondar, BelTech implements Odoo and ERPNext for Ethiopian hospitality businesses. Manage front desk, housekeeping, restaurant orders, and billing — all in Ethiopian birr with tourism compliance support.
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
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian hotels and lodges</p>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for hospitality</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian hotels</p>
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
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your hospitality project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for hotels and hospitality businesses across Ethiopia.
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

export default IndustryHospitality;
