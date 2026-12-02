// @ts-ignore
import { Factory, CheckCircle, Truck, Building2, DollarSign, Clock } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryManufacturing = () => {
  const outcomes = [
    { num: "01", title: "Controlled production", desc: "BoM, work orders, and shop-floor tracking for Ethiopian factories." },
    { num: "02", title: "Quality assurance", desc: "Inspection checkpoints aligned with Ethiopian Standards (ES) compliance." },
    { num: "03", title: "Cost visibility", desc: "Production costing in Ethiopian birr — labor, utilities, and overhead." },
  ];

  const features = [
    { icon: Factory, title: "Bill of Materials", desc: "Define raw materials and assembly steps for Ethiopian-made products." },
    { icon: Truck, title: "Work Orders", desc: "Track production from raw material intake to finished goods." },
    { icon: Building2, title: "Quality Control", desc: "ES and FDA-aligned inspection and batch traceability." },
    { icon: DollarSign, title: "Costing in ETB", desc: "Product costing in Ethiopian birr with local tax rules." },
    { icon: Clock, title: "Batch Tracking", desc: "Trace every batch for Ethiopian regulatory compliance." },
    { icon: CheckCircle, title: "Inventory Planning", desc: "Link stock to sales orders and auto-reorder locally." },
  ];

  const tiers = [
    { label: "Factory-ready", title: "Odoo Manufacturing (MRP)", desc: "Shop-floor control for Addis Ababa industrial zones." },
    { label: "Inventory-synced", title: "Odoo Inventory", desc: "Raw material tracking linked to production orders." },
    { label: "Compliance-ready", title: "Odoo Quality", desc: "Ethiopian Standards-aligned quality checkpoints." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Manufacturing ERP for Ethiopian factories"
      >
        Turn production into a controlled, measurable process with Odoo and ERPNext — from bill of materials to finished goods, priced in Ethiopian birr.
      </PageIntro>

      {/* Institutional Hero Context */}
      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-blue-50 rounded-full mb-4">
                Industrial zones · Addis Ababa · Oromia
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian manufacturing operations
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                Whether you operate in Addis Ababa's industrial zones or regional hubs, BelTech implements Odoo and ERPNext configured for Ethiopian manufacturers — BoM, work orders, quality control, and production costing — all in birr with local tax compliance.
              </p>
            </div>

            {/* Numbered Outcomes */}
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

      {/* Features Grid */}
      <section className="py-20 bg-white">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Operational capabilities</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian manufacturers</p>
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

      {/* Tier Modules */}
      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for manufacturing</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian operations</p>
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
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your manufacturing project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for manufacturers across Ethiopia, with onsite training in Addis Ababa.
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

export default IndustryManufacturing;
