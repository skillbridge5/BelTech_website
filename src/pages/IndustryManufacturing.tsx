// @ts-ignore
import { Factory, CheckCircle, Truck, Building2, DollarSign, Clock, Users, BarChart3, Shield, Cog, Package, Zap, Award, Star, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryManufacturing = () => {
  const accent = "text-brand bg-brand/5 border-brand/20";

  const capabilities = [
    { icon: Factory, title: "Bill of Materials", desc: "Multi-level BoM with version control and phantom assemblies." },
    { icon: Cog, title: "Work Orders", desc: "From raw material intake to finished goods with real-time tracking." },
    { icon: Shield, title: "Quality Control", desc: "ES and FDA-aligned inspection at every checkpoint." },
    { icon: DollarSign, title: "Costing in ETB", desc: "Product costing in Ethiopian birr with full cost rollup." },
    { icon: Package, title: "Batch Tracking", desc: "Lot and serial traceability for compliance and recalls." },
    { icon: Zap, title: "Production Planning", desc: "MRP-driven schedules linked to inventory and sales orders." },
  ];

  const tiers = [
    { label: "Factory-ready", title: "Odoo Manufacturing (MRP)", desc: "Shop-floor control with work centers and routing." },
    { label: "Inventory-synced", title: "Odoo Inventory", desc: "Raw material tracking with putaway rules and cycles." },
    { label: "Compliance-ready", title: "Odoo Quality", desc: "ES-aligned quality checks with alerts and certificates." },
  ];

  const outcomes = [
    { num: "01", title: "End-to-end traceability", desc: "From raw material lot to finished product shipment." },
    { num: "02", title: "Real-time cost control", desc: "Know your cost per unit before production starts." },
    { num: "03", title: "Compliance built-in", desc: "ES and FDA quality checks with automatic documentation." },
  ];

  const testimonials = [
    {
      quote: "BelTech reduced our production planning time by 60%. We now see real-time costs per batch in ETB.",
      author: "T. Kebede",
      role: "Plant Manager, Addis Manufacturing",
      metric: "60% faster planning",
    },
    {
      quote: "Quality compliance is now automated. ES audits that took weeks take hours with Odoo Quality.",
      author: "M. Tesfaye",
      role: "Quality Director, Hawassa Textiles",
      metric: "Audit prep: weeks → hours",
    },
    {
      quote: "Inventory accuracy hit 99.8% after go-live. No more stockouts on critical raw materials.",
      author: "S. Alemayehu",
      role: "Operations Head, Dire Dawa Foods",
      metric: "99.8% inventory accuracy",
    },
  ];

  const stats = [
    { label: "Factories live", value: "40+" },
    { label: "Avg. cost reduction", value: "18%" },
    { label: "Implementation weeks", value: "12–16" },
    { label: "Onsite training days", value: "5" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1920&q=80"
        overlayClassName="bg-gradient-to-b from-brand/50 via-brand/30 to-transparent"
        title="Manufacturing ERP for Ethiopian factories"
        label="Manufacturing"
      >
        Turn production into a controlled, measurable process with Odoo and ERPNext — from bill of materials to finished goods, priced in Ethiopian birr.
      </PageIntro>

      {/* Trust stats bar */}
      <section className="py-12 bg-brand/5 border-b border-brand/10">
        <div className="site-wide">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={i < 3 ? "border-r border-brand/20" : ""}
              >
                <div className="text-3xl md:text-4xl font-bold text-brand mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Intro section */}
      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian manufacturing
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                Whether you operate in Addis Ababa&rsquo;s industrial zones or regional hubs, BelTech implements Odoo and ERPNext configured for Ethiopian manufacturers.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 border-t border-gray-200 pt-12">
              {capabilities.slice(0, 3).map((cap, idx) => (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.4 }}
                  className="pt-8 text-center border-r border-gray-200 last:border-0 md:last:border-r-0"
                >
                  <div className="w-14 h-14 rounded-xl bg-brand/10 flex items-center justify-center mx-auto mb-4">
                    <cap.icon className="w-6 h-6 text-brand" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 mb-1">{cap.title}</h4>
                  <p className="text-sm text-gray-500">{cap.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Split image + text with better visual */}
      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="grid gap-12 md:grid-cols-2 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="relative h-[500px] rounded-2xl overflow-hidden shadow-xl border border-gray-200"
            >
              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1000&h=600&fit=crop"
                alt="Factory floor operations"
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand/30 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur px-6 py-4 rounded-xl shadow-lg border border-gray-100">
                <span className="text-xs font-bold text-brand uppercase tracking-wider mb-1 block flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  Production Floor
                </span>
                <h3 className="text-lg font-bold text-gray-900">Complete shop-floor visibility</h3>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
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
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-brand/5 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-brand/10 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4 text-brand" />
                    </div>
                    <span className="text-sm text-gray-700 font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-24 bg-gray-50">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Operational capabilities</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian manufacturers</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {capabilities.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className={`p-6 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${accent}`}
              >
                <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-brand" />
                </div>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{feature.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Measurable outcomes</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Results manufacturers see after implementation</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {outcomes.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${accent} relative overflow-hidden`}
              >
                <div className="absolute top-4 right-4 opacity-10">
                  <ArrowRight className="w-16 h-16 text-brand" />
                </div>
                <span className="text-2xl font-bold text-brand mb-3 block relative z-10">{item.num}</span>
                <h4 className="text-sm font-bold text-gray-900 mb-2 relative z-10">{item.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed relative z-10">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="py-24 bg-gray-50">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for manufacturing</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian operations</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((tier, idx) => (
              <motion.div
                key={tier.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${accent}`}
              >
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-brand bg-brand/10 rounded mb-3 uppercase tracking-wider">
                  {tier.label}
                </span>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{tier.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{tier.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white border-y border-gray-200">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">What manufacturers say</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Real results from Ethiopian factories</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className="p-7 rounded-2xl border border-gray-200 bg-gray-50/50 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center gap-1 mb-4">
                  <Star className="w-4 h-4 text-amber-500 fill-current" />
                  <Star className="w-4 h-4 text-amber-500 fill-current" />
                  <Star className="w-4 h-4 text-amber-500 fill-current" />
                  <Star className="w-4 h-4 text-amber-500 fill-current" />
                  <Star className="w-4 h-4 text-amber-500 fill-current" />
                </div>
                <p className="text-gray-700 leading-relaxed mb-5 italic">&ldquo;{t.quote}&rdquo;</p>
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-full bg-brand/10 flex items-center justify-center">
                      <Award className="w-4 h-4 text-brand" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{t.author}</div>
                      <div className="text-xs text-gray-500">{t.role}</div>
                    </div>
                  </div>
                  <div className="text-xs font-medium text-brand bg-brand/10 px-3 py-1 rounded-full inline-block">
                    {t.metric}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Implementation */}
      <section className="py-24 bg-gray-50">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Implementation process</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">From discovery to go-live</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {[
              { num: "01", title: "Discovery", desc: "Map your workflows and processes.", icon: BarChart3 },
              { num: "02", title: "Design", desc: "Configure Odoo/ERPNext for Ethiopian operations.", icon: Cog },
              { num: "03", title: "Configure", desc: "Set up modules and workflows.", icon: Shield },
              { num: "04", title: "Deploy", desc: "Migrate data and go live.", icon: Truck },
              { num: "05", title: "Train", desc: "Onsite training in Addis Ababa.", icon: Users },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col ${accent}`}
              >
                <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center mb-4">
                  <step.icon className="w-5 h-5 text-brand" />
                </div>
                <div className="flex items-start gap-3 mb-4">
                  <span className="text-2xl font-bold text-brand">{step.num}</span>
                  <h4 className="text-sm font-bold text-gray-900">{step.title}</h4>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why BelTech */}
      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Why Ethiopian manufacturers trust BelTech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Local expertise, local currency, local support</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            {[
              { icon: DollarSign, label: "ETB", desc: "Production costing in birr" },
              { icon: Shield, label: "Compliance", desc: "ES &amp; FDA quality checks" },
              { icon: Users, label: "Onsite", desc: "Training EN &amp; AM" },
            ].map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${accent}`}
              >
                <div className="w-14 h-14 rounded-xl bg-brand/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-7 h-7 text-brand" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-brand mb-2">{item.label}</div>
                <p className="text-sm text-gray-600 font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative py-20 text-white"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}></div>
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(to right, #0078B7, #005C8A)", opacity: 0.5 }}></div>
        <div className="site-shell relative z-10 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-bold text-white mb-4"
          >
            Let&rsquo;s build your factory system.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-base text-white/90 max-w-2xl mx-auto mb-8"
          >
            BelTech implements Odoo and ERPNext for manufacturers across Ethiopia.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button size="lg" variant="ghost" className="px-8 py-3 text-base bg-[#0078B7] text-white hover:bg-[#005C8A] transition-all" asChild>
              <a href="/contact">Request a Consultation</a>
            </Button>
            <Button size="lg" variant="ghost" className="px-8 py-3 text-base bg-transparent border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all" asChild>
              <a href="/industries">View All Industries</a>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default IndustryManufacturing;