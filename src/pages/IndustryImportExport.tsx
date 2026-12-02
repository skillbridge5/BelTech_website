// @ts-ignore
import { Truck, CheckCircle, DollarSign, Globe, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import importexport from "./../assets/in/import.jpg";
import PageIntro from "../components/PageIntro";

const IndustryImportExport = () => {
  const outcomes = [
    { num: "01", title: "Landed cost control", desc: "Track tax, freight, and insurance from port to warehouse in ETB." },
    { num: "02", title: "Customs compliance", desc: "Import declarations and Ethiopian Customs Commission documentation." },
    { num: "03", title: "Multi-currency trade", desc: "USD, EUR, and birr vendor accounts with live exchange rates." },
  ];

  const features = [
    { icon: Truck, title: "Landed Cost Tracking", desc: "Capture tax, transport, freight, and insurance costs." },
    { icon: DollarSign, title: "Multi-Currency Vendors", desc: "Manage supplier accounts in birr, USD, and EUR." },
    { icon: Globe, title: "Customs Documentation", desc: "Track import clearance and Ethiopian Customs compliance." },
    { icon: RefreshCw, title: "Warehouse & Delivery", desc: "Follow shipments from Djibouti port to warehouse shelf." },
    { icon: ShieldCheck, title: "Stock Expiry & Recall", desc: "Batch tracking with automated expiry alerts." },
    { icon: CheckCircle, title: "Real-Time Visibility", desc: "Dashboard for every shipment and stock level." },
  ];

  const tiers = [
    { label: "Port-ready", title: "Odoo Landing Costs", desc: "Import cost tracking from Djibouti port to Addis Ababa." },
    { label: "Customs-aligned", title: "Odoo Purchase", desc: "Multi-currency vendor management and PO tracking." },
    { label: "Stock-synced", title: "Odoo Inventory", desc: "Warehouse tracking from customs to final shelf." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image={importexport}
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Import, Export & Distribution ERP"
      >
        Visibility from shipment to warehouse shelf. Manage landed costs, multi-currency vendors, and customs documentation — priced in Ethiopian birr.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-teal-50 rounded-full mb-4">
                Djibouti Port · Addis Ababa · Dire Dawa
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian import & distribution
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                Whether you import through the Port of Djibouti or distribute across Ethiopia, BelTech configures Odoo and ERPNext for Ethiopian importers and distributors. Track landed costs in birr, manage multi-currency vendors, and stay compliant with Ethiopian Customs Commission requirements.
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
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian import-export operations</p>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for trade</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian import-export operations</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.title} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:border-[#0078B7]/30 transition-colors">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#0078B7] bg-teal-50 rounded mb-3 uppercase tracking-wider">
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
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your distribution project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for importers, exporters, and distributors across Ethiopia.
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

export default IndustryImportExport;
