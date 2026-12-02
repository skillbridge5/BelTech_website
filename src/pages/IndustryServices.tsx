// @ts-ignore
import { FileText, CheckCircle, CreditCard, Users, Clock, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import acc from "./../assets/in/acc.jpg";
import PageIntro from "../components/PageIntro";

const IndustryServices = () => {
  const outcomes = [
    { num: "01", title: "CRM & projects", desc: "Client relationships and project tracking for Ethiopian service firms." },
    { num: "02", title: "Subscription billing", desc: "Retainer and recurring billing in Ethiopian birr." },
    { num: "03", title: "Time tracking", desc: "Billable hours for consultants, accountants, and lawyers." },
  ];

  const features = [
    { icon: FileText, title: "CRM & Projects", desc: "Manage clients, projects, and invoicing in one system." },
    { icon: CreditCard, title: "Subscription Billing", desc: "Retainer and recurring billing for Ethiopian firms." },
    { icon: Users, title: "Time Tracking", desc: "Log billable hours for consultants and professionals." },
    { icon: Clock, title: "Invoice Follow-Ups", desc: "Automated reminders for unpaid invoices." },
    { icon: BarChart3, title: "Project Profitability", desc: "See which clients and projects are most profitable." },
    { icon: CheckCircle, title: "Ethiopian Tax Ready", desc: "Configured for Ethiopian VAT and withholding tax." },
  ];

  const tiers = [
    { label: "Firm-ready", title: "Odoo Accounting (ETB)", desc: "Service firm accounting in Ethiopian birr." },
    { label: "Client-synced", title: "Odoo CRM", desc: "Client relationship and pipeline management." },
    { label: "Project-aligned", title: "Odoo Project", desc: "Task planning and project profitability." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image={acc}
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="ERP for professional services & accounting firms"
      >
        Get paid without chasing clients. Manage CRM, projects, invoicing, and subscriptions in one connected system.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-blue-50 rounded-full mb-4">
                Addis Ababa · Professional firms
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian service businesses
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From accounting firms in Piassa to consulting agencies in Bole, BelTech implements Odoo and ERPNext for Ethiopian service providers. Manage CRM, projects, subscription billing, and time tracking — all in Ethiopian birr with local tax compliance.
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
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian professional firms</p>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for services</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian service firms</p>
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
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your services project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for service businesses across Ethiopia.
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

export default IndustryServices;
