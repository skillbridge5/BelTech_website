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
        label="Import / Export"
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

      {/* Implementation Process */}
      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Implementation process
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              From customs documentation to warehouse go-live, BelTech delivers your import-export ERP with minimal disruption.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
            {[
              { num: "01", title: "Discovery", desc: "Map your import workflows, landed costs, and vendor relationships." },
              { num: "02", title: "Design", desc: "Configure Odoo/ERPNext for Ethiopian Customs and ETB multi-currency." },
              { num: "03", title: "Configure", desc: "Set up warehouse tracking, delivery routes, and expiry alerts." },
              { num: "04", title: "Deploy", desc: "Migrate supplier data and go live on cloud or on-premise servers." },
              { num: "05", title: "Train", desc: "Onsite training for your logistics team in Addis Ababa, English and Amharic." },
            ].map((step) => (
              <div key={step.num} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
                <div className="flex items-start gap-3 mb-4">
                  <span className="text-2xl font-bold text-[#0078B7]">{step.num}</span>
                  <h4 className="text-sm font-bold text-gray-900">{step.title}</h4>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Local Impact */}
      <section className="py-20 bg-white">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Why Ethiopian importers trust BelTech
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Local expertise, local currency, local support — built for Djibouti port to Addis Ababa operations.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">ETB + USD</div>
              <p className="text-sm text-gray-600 font-medium">Multi-currency vendor accounts &amp; exchange rates</p>
            </div>
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">Customs-Ready</div>
              <p className="text-sm text-gray-600 font-medium">Ethiopian Customs Commission documentation</p>
            </div>
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">Onsite</div>
              <p className="text-sm text-gray-600 font-medium">Training in Addis Ababa, EN &amp; AM</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Frequently asked questions
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Answers to common questions about import-export ERP in Ethiopia.
            </p>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: "Can BelTech handle Djibouti port imports?",
                a: "Yes. We track shipments from the Port of Djibouti through Ethiopian Customs clearance to your warehouse in Addis Ababa or regional hubs.",
              },
              {
                q: "Is multi-currency supported?",
                a: "Yes. Manage vendor accounts in birr, USD, and EUR with automatic exchange rate updates.",
              },
              {
                q: "Do you provide onsite training?",
                a: "Yes. Our team delivers onsite training for logistics, procurement, and finance staff in Addis Ababa, in English and Amharic.",
              },
              {
                q: "Can we track expiry dates?",
                a: "Yes. Batch tracking with automated expiry alerts for food, pharma, and chemical imports.",
              },
            ].map((faq) => (
              <div key={faq.q} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h4 className="text-sm font-bold text-gray-900 mb-2">{faq.q}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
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
