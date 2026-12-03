// @ts-ignore
import { Building2, CheckCircle, Hammer, DollarSign, Users, Clock } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryConstructionEngineering = () => {
  const accent = "text-[#b45309] bg-amber-50 border-amber-200";

  const stats = [
    { value: "50+", label: "Projects tracked" },
    { value: "0", label: "Cost leakage" },
    { value: "99%", label: "Budget accuracy" },
  ];

  const outcomes = [
    { num: "01", title: "Project cost control", desc: "Budget vs. actual tracking in birr." },
    { num: "02", title: "Material tracking", desc: "Cement, steel, supplier to site." },
    { num: "03", title: "Subcontractor mgmt", desc: "Timesheets and payments." },
  ];


  const tiers = [
    { label: "Site-ready", title: "Odoo Accounting (ETB)", desc: "Project accounting in birr." },
    { label: "Inventory-synced", title: "Odoo Inventory", desc: "Material tracking to site." },
    { label: "Project-aligned", title: "Odoo Project", desc: "Task planning and cost tracking." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Construction & Engineering ERP"
        label="Construction"
      >
        Control project costs and eliminate leakage. Track materials, budgets, timesheets, and subcontractors.
      </PageIntro>

      <section className="py-24 bg-white border-b border-gray-200">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#b45309] bg-amber-50 rounded-full mb-4">
                Addis Ababa · Adama · Regional sites
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian construction
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Bole Medhanealem to regional infrastructure, BelTech implements Odoo and ERPNext for Ethiopian construction firms.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 border-t border-gray-200 pt-12">
              {stats.map((stat) => (
                <div key={stat.value} className="pt-8 text-center border-r border-gray-200 last:border-0 md:last:border-r-0">
                  <div className="text-4xl font-bold text-[#b45309] mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="grid gap-12 md:grid-cols-2 items-center">
            <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-xl border border-gray-200">
              <img
                src="https://images.unsplash.com/photo-1541888946425-d81bb19440e3?w=1000&h=600&fit=crop"
                alt="Construction site"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur px-6 py-4 rounded-xl shadow-md">
                <span className="text-xs font-bold text-[#b45309] uppercase tracking-wider mb-1 block">
                  Construction Site
                </span>
                <h3 className="text-lg font-bold text-gray-900">Project cost control</h3>
              </div>
            </div>
            <div>
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#b45309] bg-amber-50 rounded-full mb-4">
                Construction operations
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                Control project costs, eliminate leakage
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                Track materials, budgets vs. actuals, manage timesheets, and control subcontractor payments — all in Ethiopian birr.
              </p>
              <div className="space-y-4">
                {[
                  "Project cost tracking in birr",
                  "Material usage and supplier invoicing",
                  "Timesheets and subcontractor management",
                  "Equipment lifecycle tracking",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-[#b45309] shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-600">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Operational outcomes</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Measurable results for your projects</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {outcomes.map((item) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
                className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow ${accent}`}
              >
                <span className="text-2xl font-bold text-[#b45309] mb-3 block">{item.num}</span>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{item.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-gray-100">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for construction</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian contractors</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.title} className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow ${accent}`}>
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#b45309] bg-amber-50 rounded mb-3 uppercase tracking-wider">
                  {tier.label}
                </span>
                <h4 className="text-sm font-bold text-gray-900 mb-2">{tier.title}</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Implementation process</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">From site setup to project go-live</p>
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
                  <span className="text-2xl font-bold text-[#b45309]">{step.num}</span>
                  <h4 className="text-sm font-bold text-gray-900">{step.title}</h4>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Why Ethiopian contractors trust BelTech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Local expertise, local currency, local support</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#b45309] mb-2">ETB</div>
              <p className="text-sm text-gray-600 font-medium">Project costing in birr</p>
            </div>
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#b45309] mb-2">Compliance</div>
              <p className="text-sm text-gray-600 font-medium">Ethiopian construction reporting</p>
            </div>
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#b45309] mb-2">Onsite</div>
              <p className="text-sm text-gray-600 font-medium">Training EN &amp; AM</p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="relative py-24 text-white overflow-hidden"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(180, 83, 9, 0.9)" }}></div>
        <div className="site-shell relative z-10 text-center">
          <span className="inline-block px-3 py-1 text-xs font-bold text-amber-200 bg-amber-500/20 rounded-full mb-4 uppercase tracking-wider border border-amber-500/30">
            Get started
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Let&rsquo;s build your construction system.</h2>
          <p className="text-base text-white/90 max-w-2xl mx-auto mb-8">
            BelTech implements Odoo and ERPNext for construction firms across Ethiopia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8 py-3 text-base bg-white text-[#b45309] font-semibold hover:bg-gray-100 transition-all" asChild>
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

export default IndustryConstructionEngineering;
