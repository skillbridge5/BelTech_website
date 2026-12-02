// @ts-ignore
import { ShoppingCart, CheckCircle } from "lucide-react";
import { Button } from "../components/ui/button";
import { motion } from "framer-motion";
import above_the_footer from "./../assets/above_the_footer.jpg";
import market from "./../assets/in/market.jpg";
import PageIntro from "../components/PageIntro";

const IndustryRetailMultiBranch = () => {
  const bullets = [
    "Multi-branch POS with centralized sales reporting",
    "Barcode inventory and automated stock alerts",
    "Real-time sales dashboards across all locations",
    "Customer loyalty and promotion management",
  ];

  return (
    <div className="min-h-screen bg-white">
      <PageIntro
        image={market}
        overlayClassName="bg-gradient-to-b from-black/55 via-black/45 to-black/60"
        title="Retail & Multi-Branch ERP"
      >
        Run your shop like a modern chain. Manage POS, inventory, and sales across multiple branches from one connected system.
      </PageIntro>

      <section className="py-20 bg-[#f7f8fa]">
        <div className="site-wide">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Built for retail & multi-branch operations
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Run multi-branch POS, track barcode inventory, and monitor real-time sales dashboards — all in one system.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {bullets.map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-full bg-[#0078B7]/10 flex items-center justify-center mb-4">
                  <ShoppingCart className="w-5 h-5 text-[#0078B7]" />
                </div>
                <p className="text-gray-700 leading-relaxed">{bullet}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="site-wide">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-2xl md:text-3xl text-gray-800 italic font-semibold mb-6 leading-relaxed">
              "Know exactly what's selling, what's missing, and what's making money — from your phone."
            </p>
          </div>
        </div>
      </section>

      <section
        className="relative py-12 text-white"
        style={{
          backgroundImage: `url(${above_the_footer})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 z-0" style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}></div>
        <div className="absolute inset-0 z-0" style={{ background: "linear-gradient(to right, #0078B7, #005C8A)", opacity: 0.5 }}></div>
        <div className="site-shell relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Let's discuss your retail project.</h2>
          <p className="text-xl font-normal mb-8 max-w-3xl mx-auto">
            BelTech implements Odoo and ERPNext for retailers and multi-branch chains across Ethiopia, with onsite training and local support.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8 py-3 text-lg transition-all duration-200 hover:scale-105 bg-[#0078B7] text-white hover:bg-[#005C8A]" asChild>
              <a href="/contact">Request a Consultation</a>
            </Button>
            <Button size="lg" className="px-8 py-3 text-lg transition-all duration-200 hover:scale-105 bg-[#0078B7] text-white hover:bg-[#005C8A]" asChild>
              <a href="/industries">View All Industries</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default IndustryRetailMultiBranch;
