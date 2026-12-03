// @ts-ignore
import { Store, CheckCircle, Users, CreditCard, Hammer, Home } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryRealEstate = () => {
  const accent = "text-[#7c3aed] bg-purple-50 border-purple-200";

  const stats = [
    { value: "50+", label: "Properties tracked" },
    { value: "0", label: "Rent leakage" },
    { value: "99%", label: "Collection rate" },
  ];

  const outcomes = [
    { num: "01", title: "Tenant & lease mgmt", desc: "Manage tenants, leases, renewals." },
    { num: "02", title: "ETB rent collection", desc: "Collect rent with automated invoices." },
    { num: "03", title: "Maintenance tracking", desc: "Maintenance requests and vendors." },
  ];


  const tiers = [
    { label: "Property-ready", title: "Odoo Accounting (ETB)", desc: "Property accounting in birr." },
    { label: "Tenant-synced", title: "Odoo CRM", desc: "Tenant and lease management." },
    { label: "Multi-property", title: "Odoo Multi-Company", desc: "Multiple properties, one dashboard." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="ERP for real estate & property management"
        label="Real Estate"
      >
        Manage properties, leases, and collections. Track tenants, rent, maintenance, and accounting.
      </PageIntro>

      <section className="py-24 bg-white border-b border-gray-200">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#7c3aed] bg-purple-50 rounded-full mb-4">
                Bole Sub-City, Cameroon St., Addis Ababa, Ethiopia
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian real estate
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Bole and Kirkos apartments to commercial properties, BelTech implements Odoo and ERPNext for Ethiopian real estate firms.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 border-t border-gray-200 pt-12">
              {stats.map((stat) => (
                <div key={stat.value} className="pt-8 text-center border-r border-gray-200 last:border-0 md:last:border-r-0">
                  <div className="text-4xl font-bold text-[#7c3aed] mb-1">{stat.value}</div>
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
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1000&h=600&fit=crop"
                alt="Real estate"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur px-6 py-4 rounded-xl shadow-md">
                <span className="text-xs font-bold text-[#7c3aed] uppercase tracking-wider mb-1 block">
                  Property Operations
                </span>
                <h3 className="text-lg font-bold text-gray-900">Tenants, leases, rent — connected</h3>
              </div>
            </div>
            <div>
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#7c3aed] bg-purple-50 rounded-full mb-4">
                Real estate operations
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                Properties, leases, collections — connected
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                Manage tenants, leases, rent collection, maintenance — all in Ethiopian birr.
              </p>
              <div className="space-y-4">
                {[
                  "Tenant and lease management",
                  "Rent collection in Ethiopian birr",
                  "Maintenance tracking and vendors",
                  "Property-level accounting",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-[#7c3aed] shrink-0 mt-0.5" />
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
            <p className="text-gray-600 max-w-2xl mx-auto">Measurable results for your real estate firm</p>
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
                <span className="text-2xl font-bold text-[#7c3aed] mb-3 block">{item.num}</span>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for real estate</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian property firms</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.title} className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow ${accent}`}>
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#7c3aed] bg-purple-50 rounded mb-3 uppercase tracking-wider">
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
            <p className="text-gray-600 max-w-2xl mx-auto">From property setup to rent go-live</p>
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
                  <span className="text-2xl font-bold text-[#7c3aed]">{step.num}</span>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Why Ethiopian real estate firms trust BelTech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Local expertise, local currency, local support</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#7c3aed] mb-2">ETB</div>
              <p className="text-sm text-gray-600 font-medium">Rent collection in birr</p>
            </div>
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#7c3aed] mb-2">Compliance</div>
              <p className="text-sm text-gray-600 font-medium">Ethiopian real estate reporting</p>
            </div>
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#7c3aed] mb-2">Onsite</div>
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
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(124, 58, 237, 0.9)" }}></div>
        <div className="site-shell relative z-10 text-center">
          <span className="inline-block px-3 py-1 text-xs font-bold text-purple-200 bg-purple-500/20 rounded-full mb-4 uppercase tracking-wider border border-purple-500/30">
            Get started
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Let&rsquo;s build your real estate system.</h2>
          <p className="text-base text-white/90 max-w-2xl mx-auto mb-8">
            BelTech implements Odoo and ERPNext for real estate firms across Ethiopia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8 py-3 text-base bg-white text-[#7c3aed] font-semibold hover:bg-gray-100 transition-all" asChild>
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

export default IndustryRealEstate;
