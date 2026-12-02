// @ts-ignore
import { GraduationCap, CheckCircle, BookOpen, Users, CreditCard, BarChart3 } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryEducation = () => {
  const outcomes = [
    { num: "01", title: "Student records", desc: "Admissions, enrollment, and academics for Ethiopian schools." },
    { num: "02", title: "Fee collection", desc: "Tuition collection in Ethiopian birr with automated receipts." },
    { num: "03", title: "Parent portal", desc: "Parent communication and student progress tracking." },
  ];

  const features = [
    { icon: GraduationCap, title: "Student Records", desc: "Admissions, enrollment, and academic records." },
    { icon: BookOpen, title: "Grading & Timetables", desc: "Attendance, grading, exams, and class timetables." },
    { icon: Users, title: "Parent Portal", desc: "Parent communication, fee payments, and progress portals." },
    { icon: CreditCard, title: "Fee Collection", desc: "Tuition and fee collection in Ethiopian birr." },
    { icon: BarChart3, title: "Academic Reporting", desc: "Report cards, transcripts, and institutional reports." },
    { icon: CheckCircle, title: "Ministry Compliance", desc: "Ethiopian education regulations and reporting." },
  ];

  const tiers = [
    { label: "School-ready", title: "Odoo Accounting (ETB)", desc: "Tuition and fee collection in birr." },
    { label: "Academic-synced", title: "Odoo CRM", desc: "Student admissions and enrollment tracking." },
    { label: "Education-aligned", title: "ERPNext Education", desc: "Education modules for Ethiopian institutions." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1600&h=800&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="ERP for schools, colleges & universities"
        label="Education"
      >
        Smart management. Seamless operations. Manage admissions, academics, fees, and administration on one platform.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#0078B7] bg-blue-50 rounded-full mb-4">
                Addis Ababa University · Private colleges
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Built for Ethiopian education
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                From Addis Ababa University to private colleges and schools nationwide, BelTech implements Odoo and ERPNext for Ethiopian educational institutions. Manage admissions, academics, fees, and administration — all in Ethiopian birr with Ministry of Education compliance support.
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
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian institutions</p>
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">ERP modules for education</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Configured for Ethiopian schools</p>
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
              From admissions setup to fee go-live, BelTech delivers your education ERP with minimal disruption.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
            {[
              { num: "01", title: "Discovery", desc: "Map your admissions, academic, and fee collection workflows." },
              { num: "02", title: "Design", desc: "Configure Odoo/ERPNext for Ethiopian birr tuition and education rules." },
              { num: "03", title: "Configure", desc: "Set up student records, grading, and parent portals." },
              { num: "04", title: "Deploy", desc: "Migrate student and academic data to cloud or on-premise servers." },
              { num: "05", title: "Train", desc: "Onsite training for administrators and teachers in Addis Ababa, EN & AM." },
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
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">Why Ethiopian schools trust BelTech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Local expertise, local currency, local support — built for Addis Ababa schools and colleges.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 text-center">
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">ETB</div>
              <p className="text-sm text-gray-600 font-medium">Tuition &amp; fee collection in birr</p>
            </div>
            <div className="bg-[#f7f8fa] p-8 rounded-2xl border border-gray-100">
              <div className="text-2xl md:text-3xl font-bold text-[#0078B7] mb-2">MoE Compliant</div>
              <p className="text-sm text-gray-600 font-medium">Ethiopian education reporting support</p>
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
              Answers to common questions about education ERP in Ethiopia.
            </p>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {[
              {
                q: "Can BelTech implement ERP for my school?",
                a: "Yes. We configure Odoo and ERPNext Education for Ethiopian schools, colleges, and universities.",
              },
              {
                q: "Is ETB fee collection supported?",
                a: "Yes. Tuition and fee collection in Ethiopian birr with automated receipts.",
              },
              {
                q: "Do you provide onsite training?",
                a: "Yes. Onsite training for administrators, teachers, and finance staff in Addis Ababa, in English and Amharic.",
              },
              {
                q: "Can we manage parent portals?",
                a: "Yes. Parent communication, fee payments, and student progress tracking portals.",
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
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Let's discuss your education project.</h2>
          <p className="text-base font-normal mb-8 max-w-2xl mx-auto text-white/90">
            BelTech implements Odoo and ERPNext for schools, colleges, and universities across Ethiopia.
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

export default IndustryEducation;
