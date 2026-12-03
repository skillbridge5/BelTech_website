// @ts-ignore
import { Factory, CheckCircle, Truck, Building2, DollarSign, Clock, Users, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryManufacturing = () => {
  const accent = "text-[#0f172a] bg-slate-50 border-slate-200";

  const stats = [
    { value: "30%", label: "Cost reduction" },
    { value: "24/7", label: "Production tracking" },
    { value: "99%", label: "Inventory accuracy" },
  ];


  const features = [
    { icon: Factory, title: "Bill of Materials", desc: "Raw materials and assembly steps." },
    { icon: Truck, title: "Work Orders", desc: "Raw material intake to finished goods." },
    { icon: Building2, title: "Quality Control", desc: "ES and FDA-aligned inspection." },
    { icon: DollarSign, title: "Costing in ETB", desc: "Product costing in Ethiopian birr." },
    { icon: Clock, title: "Batch Tracking", desc: "Batch traceability for compliance." },
    { icon: CheckCircle, title: "Inventory Planning", desc: "Link stock to sales orders." },
  ];

  const tiers = [
    { label: "Factory-ready", title: "Odoo Manufacturing (MRP)", desc: "Shop-floor control." },
    { label: "Inventory-synced", title: "Odoo Inventory", desc: "Raw material tracking." },
    { label: "Compliance-ready", title: "Odoo Quality", desc: "ES-aligned quality checks." },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageIntro
        image="https://images.unsplash.com/photo-1581092150261-408154793351?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/60 via-black/40 to-black/70"
        title="Manufacturing ERP for Ethiopian factories"
        label="Manufacturing"
      >
        Turn production into a controlled, measurable process with Odoo and ERPNext — from bill of materials to finished goods, priced in Ethiopian birr.
      </PageIntro>

      {/* Stats hero */}
      <section className="py-20 bg-white border-b border-gray-200">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded-full mb-4">
                Industrial zones · Addis Ababa · Oromia
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian manufacturing
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                Whether you operate in Addis Ababa&rsquo;s industrial zones or regional hubs, BelTech implements Odoo and ERPNext configured for Ethiopian manufacturers.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 border-t border-gray-200 pt-12">
              {stats.map((stat) => (
                <div key={stat.value} className="pt-8 text-center border-r border-gray-200 last:border-0 md:last:border-r-0">
                  <div className="text-4xl font-bold text-[#0f172a] mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Split image + text */}
      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="grid gap-12 md:grid-cols-2 items-center">
            <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-xl border border-gray-200">
              <img
                src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1000&h=600&fit=crop"
                alt="Factory floor"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur px-6 py-4 rounded-xl shadow-md">
                <span className="text-xs font-bold text-[#0f172a] uppercase tracking-wider mb-1 block">
                  Production Floor
                </span>
                <h3 className="text-lg font-bold text-gray-900">Complete shop-floor visibility</h3>
              </div>
            </div>
            <div>
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0f172a] bg-gray-100 rounded-full mb-4">
                Operations
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                Everything you need to run production
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                From raw materials to finished goods, track every step of your manufacturing process in one system. Bill of materials, work orders, quality control, and production costing — all in Ethiopian birr.
              </p>
              <div className="space-y-4">
                {[
                  "BoM and assembly tracking",
                  "Work order management",
                  "Quality inspection checkpoints",
                  "Production costing in ETB",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-[#0f172a] shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-600">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-100">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Operational capabilities</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian manufacturers</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className={`p-6 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow ${accent}`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#0f172a]/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-[#0f172a]" />
                </div>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{feature.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for manufacturing</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian operations</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.title} className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow ${accent}`}>
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#0f172a] bg-gray-100 rounded mb-3 uppercase tracking-wider">
                  {tier.label}
                </span>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{tier.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Implementation */}
      <section className="py-24 bg-gray-100">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Implementation process</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">From discovery to go-live</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {[
              { num: "01", title: "Discovery", desc: "Map your workflows and processes." },
              { num: "02", title: "Design", desc: "Configure Odoo/ERPNext for Ethiopian operations." },
              { num: "03", title: "Configure", desc: "Set up modules and workflows." },
              { num: "04", title: "Deploy", desc: "Migrate data and go live." },
              { num: "05", title: "Train", desc: "Onsite training in Addis Ababa." },
            ].map((step) => (
              <div key={step.num} className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm flex flex-col ${accent}`}>
                <div className="flex items-start gap-3 mb-4">
                  <span className="text-2xl font-bold text-[#0f172a]">{step.num}</span>
                  <h4 className="text-sm font-bold text-gray-900">{step.title}</h4>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative py-24 text-white overflow-hidden"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(15, 23, 42, 0.9)" }}></div>
        <div className="site-shell relative z-10 text-center">
          <span className="inline-block px-3 py-1 text-xs font-bold text-slate-200 bg-white/10 rounded-full mb-4 uppercase tracking-wider border border-white/20">
            Get started
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Let&rsquo;s build your factory system.</h2>
          <p className="text-base text-white/90 max-w-2xl mx-auto mb-8">
            BelTech implements Odoo and ERPNext for manufacturers across Ethiopia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8 py-3 text-base bg-white text-[#0f172a] font-semibold hover:bg-gray-100 transition-all" asChild>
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
