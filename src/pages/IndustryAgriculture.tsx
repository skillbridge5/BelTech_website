// @ts-ignore
import { Sprout, CheckCircle, Truck, Clock, Users, DollarSign } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryAgriculture = () => {
  const accent = "text-[#15803d] bg-green-50 border-green-200";

  const stats = [
    { value: "50+", label: "Farms tracked" },
    { value: "0", label: "Input waste" },
    { value: "99%", label: "Yield accuracy" },
  ];

  const outcomes = [
    { num: "01", title: "Crop & livestock", desc: "Track crops, livestock, and farm yields." },
    { num: "02", title: "Harvest & market", desc: "Harvest schedules and market linkage." },
    { num: "03", title: "ETB farm costing", desc: "Production costs per hectare in birr." },
  ];


  const tiers = [
    { label: "Farm-ready", title: "Odoo Inventory", desc: "Farm inputs, seeds, equipment tracking." },
    { label: "Market-linked", title: "Odoo CRM", desc: "Farmer registries and market linkage." },
    { label: "Cost-ready", title: "Odoo Accounting (ETB)", desc: "Farm costing in Ethiopian birr." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1625246213171-7019931d3738?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="ERP for agriculture & farming"
        label="Agriculture"
      >
        Manage from farm to market. Track crops, livestock, harvests, and supply chains.
      </PageIntro>

      <section className="py-24 bg-white border-b border-gray-200">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#15803d] bg-green-50 rounded-full mb-4">
                2nd floor, cool building, lamberet
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian agriculture
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Rift Valley farms to coffee-growing regions, BelTech implements Odoo and ERPNext for Ethiopian agribusinesses.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 border-t border-gray-200 pt-12">
              {stats.map((stat) => (
                <div key={stat.value} className="pt-8 text-center border-r border-gray-200 last:border-0 md:last:border-r-0">
                  <div className="text-4xl font-bold text-[#15803d] mb-1">{stat.value}</div>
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
                src="https://images.unsplash.com/photo-1625246213171-7019931d3738?w=1000&h=600&fit=crop"
                alt="Farm"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur px-6 py-4 rounded-xl shadow-md">
                <span className="text-xs font-bold text-[#15803d] uppercase tracking-wider mb-1 block">
                  Farm Operations
                </span>
                <h3 className="text-lg font-bold text-gray-900">Farm to market, connected</h3>
              </div>
            </div>
            <div>
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#15803d] bg-green-50 rounded-full mb-4">
                Agriculture operations
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
                Manage from farm to market
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                Track crops, livestock, harvests, and supply chains — all in Ethiopian birr.
              </p>
              <div className="space-y-4">
                {[
                  "Crop and livestock tracking",
                  "Harvest and yield management",
                  "Market linkage for farmers",
                  "Input inventory tracking",
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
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
            <p className="text-gray-600 max-w-2xl mx-auto">Measurable results for your agribusiness</p>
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
                <span className="text-2xl font-bold text-[#15803d] mb-3 block">{item.num}</span>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for agriculture</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian agribusinesses</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tiers.map((tier) => (
              <div key={tier.title} className={`p-7 rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow ${accent}`}>
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold text-[#15803d] bg-green-50 rounded mb-3 uppercase tracking-wider">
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
            <p className="text-gray-600 max-w-2xl mx-auto">From farm setup to market go-live</p>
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
                  <span className="text-2xl font-bold text-[#15803d]">{step.num}</span>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Why Ethiopian agribusinesses trust BelTech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Local expertise, local currency, local support</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#15803d] mb-2">ETB</div>
              <p className="text-sm text-gray-600 font-medium">Farm costing in birr</p>
            </div>
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#15803d] mb-2">Market-linked</div>
              <p className="text-sm text-gray-600 font-medium">Connect farms to markets</p>
            </div>
            <div className={`p-8 rounded-2xl border border-gray-200 bg-white shadow-sm ${accent}`}>
              <div className="text-3xl md:text-4xl font-bold text-[#15803d] mb-2">Onsite</div>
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
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(21, 128, 61, 0.9)" }}></div>
        <div className="site-shell relative z-10 text-center">
          <span className="inline-block px-3 py-1 text-xs font-bold text-green-200 bg-green-500/20 rounded-full mb-4 uppercase tracking-wider border border-green-500/30">
            Get started
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Let&rsquo;s build your agriculture system.</h2>
          <p className="text-base text-white/90 max-w-2xl mx-auto mb-8">
            BelTech implements Odoo and ERPNext for agribusinesses across Ethiopia.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8 py-3 text-base bg-white text-[#15803d] font-semibold hover:bg-gray-100 transition-all" asChild>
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

export default IndustryAgriculture;
