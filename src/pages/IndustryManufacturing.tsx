// @ts-ignore
import { Factory, CheckCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import PageIntro from "../components/PageIntro";

const IndustryManufacturing = () => {
  const bullets = [
    "BoM, work orders, and quality control on the shop floor",
    "Batch & lot tracking for compliance and traceability",
    "Production cost analysis and real-time dashboards",
    "Inventory and raw material planning linked to sales orders",
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&h=600&fit=crop"
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Manufacturing ERP for Ethiopian factories"
      >
        Turn production into a controlled, measurable process with Odoo and ERPNext — from bill of materials to finished goods.
      </PageIntro>

      {/* Features Section */}
      <section className="py-12 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Built for manufacturing operations
            </h2>
            <p className="text-base text-gray-600 max-w-2xl mx-auto">
              Manage work orders, track batches, control quality, and see production costs in one connected system.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {bullets.map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="w-8 h-8 rounded-full bg-[#0078B7]/10 flex items-center justify-center mb-3">
                  <Factory className="w-4 h-4 text-[#0078B7]" />
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{bullet}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Section */}
      <section className="py-12 bg-white">
        <div className="site-wide">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xl md:text-2xl text-gray-800 italic font-semibold mb-4 leading-relaxed">
              "No more guesswork. Know your cost per product before you produce."
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="relative py-8 text-white"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}></div>
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(to right, #0078B7, #005C8A)", opacity: 0.5 }}></div>
        <div className="site-shell relative z-10 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Let's discuss your manufacturing project.</h2>
          <p className="text-base font-normal mb-6 max-w-3xl mx-auto">
            BelTech implements Odoo and ERPNext for manufacturers across Ethiopia, with onsite training and local support.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" className="px-6 py-2.5 text-base transition-all duration-200 hover:scale-105 bg-[#0078B7] text-white hover:bg-[#005C8A]" asChild>
              <a href="/contact">Request a Consultation</a>
            </Button>
            <Button size="lg" className="px-6 py-2.5 text-base transition-all duration-200 hover:scale-105 bg-[#0078B7] text-white hover:bg-[#005C8A]" asChild>
              <a href="/industries">View All Industries</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default IndustryManufacturing;
