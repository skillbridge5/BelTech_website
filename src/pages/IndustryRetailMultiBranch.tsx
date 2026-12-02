// @ts-ignore
import { ShoppingCart, CheckCircle, Store, CreditCard, Users, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import market from "./../assets/in/market.jpg";
import PageIntro from "../components/PageIntro";

const IndustryRetailMultiBranch = () => {
  const outcomes = [
    { num: "01", title: "Multi-branch POS", desc: "Centralized checkouts and sales reporting across Addis Ababa branches." },
    { num: "02", title: "Barcode inventory", desc: "Track stock across warehouses and shops with low-stock alerts." },
    { num: "03", title: "Mobile payments", desc: "Telebirr, M-Birr, and cash payments integrated at point of sale." },
  ];

  const features = [
    { icon: ShoppingCart, title: "Multi-Branch POS", desc: "Run checkouts across branches with centralized reporting." },
    { icon: Store, title: "Barcode Inventory", desc: "Track stock across locations with automated low-stock alerts." },
    { icon: CreditCard, title: "Telebirr & Mobile Payments", desc: "Integrate Telebirr, M-Birr, and cash at POS." },
    { icon: Users, title: "Customer Loyalty", desc: "Loyalty programs and promotions for Ethiopian shoppers." },
    { icon: BarChart3, title: "Real-Time Dashboards", desc: "View sales, stock, and profit per branch." },
    { icon: CheckCircle, title: "Multi-Branch Consolidation", desc: "Consolidate all branch reports into one HQ dashboard." },
  ];

  const tiers = [
    { label: "Chain-ready", title: "Odoo Point of Sale", desc: "Multi-branch checkout with centralized sales reporting." },
    { label: "Stock-synced", title: "Odoo Inventory", desc: "Barcode tracking and automated reordering." },
    { label: "Payment-ready", title: "Odoo Accounting (ETB)", desc: "ETB accounting with mobile money integration." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image={market}
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Retail & Multi-Branch ERP"
        label="Retail"
      >
        Run your shop like a modern chain. Manage POS, inventory, and sales across multiple branches from one connected system.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-blue-50 rounded-full mb-4">
                Piassa · Bole · Adama · Multi-branch
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian retail & chains
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Piassa to Bole, BelTech implements Odoo and ERPNext for Ethiopian retailers. Run multi-branch POS, accept Telebirr and mobile payments, track barcode inventory, and consolidate sales reports — all in Ethiopian birr.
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
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian shops and chains</p>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for retail</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian shops and chains</p>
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

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Implementation process</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              From store setup to multi-branch go-live, BelTech delivers your retail ERP with minimal disruption.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
            {[
              { num: "01", title: "Discovery", desc: "Map your store layouts, POS workflows, and inventory sources." },
              { num: "02", title: "Design", desc: "Configure Odoo/ERPNext for Ethiopian tax and Telebirr integration." },
              { num: "03", title: "Configure", desc: "Set up multi-branch POS, barcode stock, and dashboards." },
              { num: "04", title: "Deploy", desc: "Migrate product and customer data to cloud or on-premise servers." },
              { num: "05", title: "Train", desc: "Onsite training for cashiers and store managers in Addis Ababa, EN & AM." },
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

      <section className="py-20 bg-white">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Why Ethiopian retailers trust BelTech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Local expertise, local currency, local support — built for Piassa to Bole retail operations.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">ETB</div>
              <p className="text-sm text-gray-600 font-medium">Billing in Ethiopian birr</p>
            </div>
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">Mobile Money</div>
              <p className="text-sm text-gray-600 font-medium">Telebirr &amp; M-Birr POS integration</p>
            </div>
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">Onsite</div>
              <p className="text-sm text-gray-600 font-medium">Training in Addis Ababa, EN &amp; AM</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Frequently asked questions</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Answers to common questions about retail ERP in Ethiopia.
            </p>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: "Can BelTech implement multi-branch POS?",
                a: "Yes. We configure Odoo Point of Sale for Ethiopian retailers with centralized reporting across all branches.",
              },
              {
                q: "Is Telebirr supported?",
                a: "Yes. POS integration with Telebirr, M-Birr, and cash payments in Ethiopian birr.",
              },
              {
                q: "Do you provide onsite training?",
                a: "Yes. Onsite training for cashiers, store managers, and accountants in Addis Ababa, in English and Amharic.",
              },
              {
                q: "Can we consolidate branch reports?",
                a: "Yes. Consolidate sales, stock, and profit reports from all branches into one headquarters dashboard.",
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
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your retail project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for retailers and multi-branch chains across Ethiopia.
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

export default IndustryRetailMultiBranch;
