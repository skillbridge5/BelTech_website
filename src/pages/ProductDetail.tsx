// @ts-ignore
import { ArrowLeft } from "lucide-react";
// @ts-ignore
import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Building2,
  CalendarCheck,
  Fingerprint,
  Calculator,
  Clock,
  LayoutDashboard,
  Shield,
  Target,
  Users,
  PieChart,
  Wallet,
// @ts-ignore
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Button } from "../components/ui/button";
import { getProducts } from "../api/client";
import type { Product } from "../api/client";
import { resolveImageUrl } from "../lib/image";
import { sanitizeBlogHtml, isHtmlContent } from "../lib/sanitizeHtml";
import { applyPageSeo } from "../seo/applySeo";
import { productSeoFromProduct } from "../seo/dynamic";
import { resolvePageSeo } from "../seo/pages";
import above_the_footer from "../assets/above_the_footer.jpg";
import humanResource from "../assets/homepage/human-resource.svg";
type ProductModule = {
  title: string;
  body: string;
  icon: LucideIcon;
};

type DeepDiveCard = {
  title: string;
  body: string;
  icon: LucideIcon;
};

type ProductPanel = {
  kicker: string;
  title: string;
  titleAccent?: string;
  body: string;
  image: string;
  imageAlt: string;
  flip?: boolean;
  objectPosition?: string;
  imageFit?: "cover" | "contain";
  imageBackground?: string;
};

type ProductPage = {
  title: string;
  kicker: string;
  summary: string;
  detail?: string;
  image: string;
  imageAlt?: string;
  imageBackground?: string;
  modules: ProductModule[];
  more?: { heading?: string; intro: string; items: { title: string; icon: LucideIcon }[] };
  flow?: {
    heading: string;
    intro: string;
    steps: { title: string; body: string; icon: LucideIcon }[];
  };
  spotlight?: ProductPanel;
  companion?: ProductPanel;
  deepDiveCards?: DeepDiveCard[];
  deepDiveIntro?: string;
  hideBottomCta?: boolean;
};

const tones = ["#0078B7", "#1493D4", "#0C6A8A", "#3D8EB5"];

// @ts-ignore
const products: Record<string, ProductPage> = {};

const AppMark = ({ icon: Icon, tone, size = "lg" }: { icon: LucideIcon; tone: string; size?: "lg" | "sm" }) => (
  <div
    className={`flex items-center justify-center text-white ${
      size === "lg" ? "h-[4.75rem] w-[4.75rem] rounded-[1.4rem]" : "h-11 w-11 rounded-2xl"
    }`}
    style={{ backgroundColor: tone, boxShadow: "0 12px 28px rgba(0, 90, 140, 0.18)" }}
  >
    <Icon className={size === "lg" ? "h-8 w-8" : "h-5 w-5"} strokeWidth={1.75} />
  </div>
);

const defaultModuleIcons: LucideIcon[] = [
  Boxes,
  Building2,
  CalendarCheck,
  Fingerprint,
  Shield,
  Target,
  Users,
  PieChart,
  Wallet,
  Clock,
  LayoutDashboard,
  Calculator,
];

/**
 * Curated detail content for the four published products. The API still owns
 * the product list, but these records make each detail page useful even when a
 * product has no rich text saved in the admin editor.
 */
const curatedProductDetails: Record<string, ProductPage> = {
  "ethiopian-hrms": {
    title: "BelTech Ethiopian HRMS",
    kicker: "Payroll, tax and biometric attendance built for Ethiopia",
    summary:
      "Payroll, attendance and HR software built in Ethiopia for Ethiopian labour rules, running on Odoo and ready to connect to biometric devices.",
    image: "/assets/homepage/human-resource.svg",
    imageAlt: "Ethiopian HRMS icon",
    detail: `<h2>Payroll that follows Ethiopian rules</h2>
      <p>The system calculates progressive income tax, 7% employee pension and 11% employer pension, overtime, severance and leave balances from approved attendance records. Statutory reports and payslips are generated from the same data, reducing reconciliation work at month end.</p>
      <h2>Biometric attendance and self-service</h2>
      <p>ZKTeco fingerprint and face recognition devices sync punches into shift schedules, overtime and payroll. Employees view payslips, request leave and track approvals through a web and mobile portal, while managers approve requests with a clear audit trail.</p>
      <p>HRMS can be deployed in the cloud or on your own servers in Addis Ababa, and connects to the accounting and cost centres in your wider ERP system.</p>`,
    spotlight: {
      kicker: "Biometric attendance",
      title: "Attendance machines connected to payroll",
      body: "ZKTeco fingerprint and face devices send punches into shifts, overtime and approved time data for payroll.",
      image: "/assets/homepage/attendance.jpg",
      imageAlt: "Biometric attendance machine",
      imageFit: "contain",
      imageBackground: "#ffffff",
    },
    companion: {
      kicker: "Odoo payroll",
      title: "Payslips built for Ethiopian rules",
      body: "Progressive tax, pension, overtime and leave balances are calculated in Odoo and published as statutory payslips.",
      image: "/assets/homepage/odoo-payslip.png",
      imageAlt: "Odoo payroll payslip",
      flip: true,
      imageFit: "contain",
      imageBackground: "#ffffff",
    },
    deepDiveIntro:
      "A closer look at the payroll, attendance and self-service workflows behind Ethiopian HR operations.",
    deepDiveCards: [
      {
        title: "Payroll engine",
        body: "Progressive income tax, pension, overtime, severance and leave balances calculated from approved time data.",
        icon: Calculator,
      },
      {
        title: "Biometric time capture",
        body: "ZKTeco fingerprint and face punches sync into shifts, overtime and monthly payroll without manual registers.",
        icon: Fingerprint,
      },
      {
        title: "Employee self-service",
        body: "Payslips, leave requests and approval status available to staff on web and mobile.",
        icon: Users,
      },
      {
        title: "Deployment and integration",
        body: "Cloud or local servers in Addis Ababa, connected to accounting and cost centres in your wider ERP.",
        icon: Building2,
      },
    ],
    modules: [
      {
        title: "Ethiopian payroll",
        body: "Progressive income tax, pension contributions, overtime, severance and leave balances.",
        icon: Calculator,
      },
      {
        title: "Biometric attendance",
        body: "ZKTeco fingerprint and face devices feed shifts, overtime and monthly payroll.",
        icon: Fingerprint,
      },
      {
        title: "Employee self-service",
        body: "Payslips, leave requests and approval tracking on web and mobile.",
        icon: Users,
      },
      {
        title: "Statutory reporting",
        body: "Payslips and HR reports generated from the same approved attendance data.",
        icon: PieChart,
      },
      {
        title: "Leave management",
        body: "Leave balances, requests and approvals tracked in one place.",
        icon: CalendarCheck,
      },
      {
        title: "Shift scheduling",
        body: "Rosters, overtime rules and device punches aligned before payroll.",
        icon: Clock,
      },
      {
        title: "Pension and deductions",
        body: "7% employee and 11% employer pension with statutory deductions.",
        icon: Shield,
      },
      {
        title: "Approval workflow",
        body: "Managers review time and leave requests with a clear audit trail.",
        icon: Target,
      },
      {
        title: "Employee records",
        body: "Contracts, documents and service history kept with payroll data.",
        icon: Users,
      },
      {
        title: "ERP and cost centres",
        body: "Payroll postings connect to accounting and cost centres.",
        icon: LayoutDashboard,
      },
      {
        title: "Cloud or on-premise",
        body: "Run in the cloud or on your own servers in Addis Ababa.",
        icon: Building2,
      },
    ],
    flow: {
      heading: "From punch to payslip",
      intro: "One approved path from biometric attendance to a published payslip.",
      steps: [
        { title: "Capture attendance", body: "Fingerprint or face punches arrive from ZKTeco devices.", icon: Fingerprint },
        { title: "Approve time and leave", body: "Managers review shifts, overtime and leave requests.", icon: CalendarCheck },
        { title: "Calculate payroll", body: "Ethiopian tax, pension and deductions are applied automatically.", icon: Calculator },
        { title: "Publish payslips", body: "Employees see final payslips in the self-service portal.", icon: Users },
      ],
    },
  },
  carecentral: {
    title: "CareCentral",
    kicker: "Hospital and clinic management for Ethiopian providers",
    summary:
      "CareCentral brings patient records, outpatient and inpatient care, laboratory, pharmacy and billing into one healthcare ERP for Ethiopian hospitals and clinics.",
    image: "/assets/homepage/care.jpg",
    detail: `<h2>One record across every department</h2>
      <p>Registration, triage, consultations, admissions, investigations, prescriptions and billing all reference the same patient record. Clinicians see relevant history, laboratory results and current medication, while administrators see bed occupancy, revenue and stock levels without reconciling separate registers.</p>
      <h2>Built for local conditions</h2>
      <p>CareCentral supports on-premise installation on hospital servers so clinical work continues during internet downtime and patient data stays within the organisation. Role-based access protects sensitive records, and reports can be configured for management and regulatory needs.</p>`,
    deepDiveIntro:
      "A closer look at the clinical, pharmacy and reporting workflows behind Ethiopian hospitals and clinics.",
    deepDiveCards: [
      {
        title: "One patient record",
        body: "Registration, triage, notes, results, prescriptions and billing all reference the same patient file.",
        icon: Users,
      },
      {
        title: "Lab and pharmacy",
        body: "Investigations, results and medicines update the patient record without separate paper registers.",
        icon: Boxes,
      },
      {
        title: "Beds and revenue",
        body: "Administrators see bed occupancy, charges and stock levels together instead of reconciling departments.",
        icon: PieChart,
      },
      {
        title: "Local and secure",
        body: "On-premise hosting, role-based access and configurable reports keep records local and controlled.",
        icon: Shield,
      },
    ],
    modules: [
      {
        title: "OPD, IPD and EMR",
        body: "Registration, triage, consultations, admissions and shared patient history.",
        icon: Users,
      },
      {
        title: "Laboratory",
        body: "Investigations, results and reporting linked to the patient record.",
        icon: Fingerprint,
      },
      {
        title: "Pharmacy",
        body: "Prescriptions, dispensing and stock movement in one place.",
        icon: Boxes,
      },
      {
        title: "Billing and reports",
        body: "Unified invoices, revenue, occupancy and management reports.",
        icon: PieChart,
      },
      {
        title: "Patient registration",
        body: "One record per visit, linked to every department that treats the patient.",
        icon: Users,
      },
      {
        title: "Triage and consultation",
        body: "Clinical notes, orders and relevant history captured at the point of care.",
        icon: CalendarCheck,
      },
      {
        title: "Bed management",
        body: "Admissions, bed allocation and live occupancy for inpatient teams.",
        icon: Building2,
      },
      {
        title: "Patient history",
        body: "Past visits, results and current medication visible to clinicians.",
        icon: Fingerprint,
      },
      {
        title: "Prescription tracking",
        body: "Prescriptions and dispensing stay linked to the same patient file.",
        icon: Shield,
      },
      {
        title: "Stock levels",
        body: "Medicine movement and current stock visible to administrators.",
        icon: Boxes,
      },
      {
        title: "Role-based access",
        body: "Sensitive clinical records protected by role-based permissions.",
        icon: Target,
      },
      {
        title: "On-premise deployment",
        body: "Runs on hospital servers so work continues during internet downtime.",
        icon: Building2,
      },
    ],
    flow: {
      heading: "The CareCentral patient flow",
      intro: "From registration to billing without recalculating the same record.",
      steps: [
        { title: "Register patient", body: "Create one record for the whole visit.", icon: Users },
        { title: "Consult and admit", body: "Clinicians record notes, orders and bed allocation.", icon: CalendarCheck },
        { title: "Lab and pharmacy", body: "Results and medicines update the same file.", icon: Boxes },
        { title: "Bill and report", body: "Charges, stock and revenue are reported together.", icon: PieChart },
      ],
    },
  },
  school360: {
    title: "School360",
    kicker: "School ERP for admissions, fees, exams and parents",
    summary:
      "School360 manages admissions, attendance, examinations, fees and parent communication in one school ERP built for Ethiopian schools.",
    image: "/assets/homepage/school.jpg",
    detail: `<h2>Administration in one place</h2>
      <p>Admissions, student files, class allocation, biometric attendance, grading, report cards and fee collection are recorded in one system. Finance staff see outstanding fees by class and term, teachers record marks and attendance, and school leaders track enrolment and performance trends.</p>
      <p>Parents use a web portal to check attendance, results, notices and fee receipts, reducing the volume of phone calls and paper notices.</p>`,
    deepDiveIntro:
      "A closer look at the admissions, academic and fee workflows behind Ethiopian schools.",
    deepDiveCards: [
      {
        title: "Admissions and records",
        body: "Applications, enrolment, class placement and documents stay in one complete student file.",
        icon: Users,
      },
      {
        title: "Attendance and grading",
        body: "Biometric attendance and teacher marks feed the same term report and report card.",
        icon: CalendarCheck,
      },
      {
        title: "Fees and receipts",
        body: "Tuition, transport charges, outstanding balances and receipts are visible by class and term.",
        icon: Wallet,
      },
      {
        title: "Parent and leadership view",
        body: "Parents see results and notices online while leaders track enrolment and performance trends.",
        icon: LayoutDashboard,
      },
    ],
    modules: [
      {
        title: "Admissions and student files",
        body: "Applications, enrolment, class allocation and complete student records.",
        icon: Users,
      },
      {
        title: "Attendance and grading",
        body: "Biometric attendance, mark entry and report card generation.",
        icon: CalendarCheck,
      },
      {
        title: "Fees and transport",
        body: "Tuition, bus billing, receipts and outstanding balances by class and term.",
        icon: Wallet,
      },
      {
        title: "Parent portal",
        body: "Attendance, results, notices and receipts available online.",
        icon: LayoutDashboard,
      },
      {
        title: "Class allocation",
        body: "Students placed into the right class, section and academic term.",
        icon: Users,
      },
      {
        title: "Teacher mark entry",
        body: "Subject marks captured by teachers and tied to term reports.",
        icon: Target,
      },
      {
        title: "Report cards",
        body: "Report cards generated from stored marks and attendance records.",
        icon: PieChart,
      },
      {
        title: "Outstanding fees",
        body: "Balances visible by class, student and term for finance teams.",
        icon: Wallet,
      },
      {
        title: "Fee receipts",
        body: "Payments posted and receipts shared with parents online.",
        icon: Shield,
      },
      {
        title: "Student documents",
        body: "Supporting documents kept with each student record.",
        icon: Fingerprint,
      },
      {
        title: "School notices",
        body: "Announcements published directly to the parent portal.",
        icon: LayoutDashboard,
      },
    ],
    flow: {
      heading: "The School360 academic flow",
      intro: "One connected path from admission to report card and fee receipt.",
      steps: [
        { title: "Admit student", body: "Capture application, documents and class placement.", icon: Users },
        { title: "Track attendance", body: "Daily attendance and teacher mark entry stay together.", icon: CalendarCheck },
        { title: "Run exams", body: "Grades and report cards are produced from the same records.", icon: Target },
        { title: "Collect fees", body: "Finance posts payments and issues receipts.", icon: Wallet },
        { title: "Notify parents", body: "Results, notices and fee status reach the parent portal.", icon: LayoutDashboard },
      ],
    },
  },
  "yes-pos": {
    title: "Yes POS",
    kicker: "Hotel, restaurant and retail point of sale for Ethiopia",
    summary:
      "A comprehensive hotel and room management system featuring integrated POS, kitchen workflows, cashier operations, front desk check-ins, room availability tracking, and housekeeping management.",
    image: "https://api.beltechsolns.et/uploads/1795174334564-yes-pos_logo.jpg",
    imageAlt: "Yes POS logo",
    imageBackground: "#111827",
    detail: `<h2>One system from front desk to cashier</h2>
      <p>Reception staff check guests in, assign rooms and see live availability without a separate paper register. Orders placed in the restaurant, bar or through room service reach the kitchen as clear preparation tickets, and approved charges post to the correct guest folio or sales invoice.</p>
      <p>Cashiers close tables and room charges from one till, with receipts and daily settlement reports that reconcile against payments and room occupancy.</p>
      <h2>Inventory, housekeeping and local reporting</h2>
      <p>Stock levels update as items are sold or used in recipes, so managers can watch low-stock alerts, wastage and item movement. Housekeeping sees room status changes as guests check out, and supervisors can assign cleaning tasks before the next arrival.</p>
      <p>Yes POS supports Ethiopian tax handling and local payment methods, and it can be connected with BelTech ERP, accounting and HR records for a single view of daily operations.</p>`,
    spotlight: {
      kicker: "Yes POS",
      title: "One system for rooms, orders and payments",
      body: "Front desk, kitchen, cashier, inventory and housekeeping working from the same record.",
      image: "https://api.beltechsolns.et/uploads/1795174334564-yes-pos_logo.jpg",
      imageAlt: "Yes POS logo",
      imageFit: "contain",
      imageBackground: "#111827",
    },
    deepDiveIntro:
      "A closer look at the connected capabilities behind daily hotel, restaurant and retail work.",
    deepDiveCards: [
      {
        title: "Front desk and rooms",
        body: "Check guests in, assign rooms and see live availability. Charges post to the correct folio without a separate paper register.",
        icon: Building2,
      },
      {
        title: "Kitchen to cashier",
        body: "Orders reach the kitchen as clear preparation tickets, then cashiers settle tables and room charges with tax-compliant receipts.",
        icon: Wallet,
      },
      {
        title: "Inventory and recipes",
        body: "Every sale and recipe update reduces stock, so managers can watch movement, wastage and low-stock alerts in real time.",
        icon: Boxes,
      },
      {
        title: "Housekeeping and reporting",
        body: "Room status changes become cleaning tasks, while sales, payments and occupancy feed daily reports for local decisions.",
        icon: LayoutDashboard,
      },
    ],
    modules: [
      {
        title: "Front desk and rooms",
        body: "Check-ins, room availability, guest folios and room status.",
        icon: Building2,
      },
      {
        title: "POS and ordering",
        body: "Counter, restaurant, bar and room-service orders in one till.",
        icon: Wallet,
      },
      {
        title: "Kitchen workflow",
        body: "Preparation tickets, status updates and plated-item tracking.",
        icon: Clock,
      },
      {
        title: "Payments and receipts",
        body: "Cash, card and mobile payments with Ethiopian tax handling.",
        icon: Shield,
      },
      {
        title: "Inventory and recipes",
        body: "Stock movement, low-stock alerts and ingredient usage.",
        icon: Boxes,
      },
      {
        title: "Housekeeping",
        body: "Cleaning assignments and room readiness before the next guest.",
        icon: CalendarCheck,
      },
      {
        title: "Guest folios",
        body: "Room charges and restaurant orders post to the correct guest account.",
        icon: Users,
      },
      {
        title: "Local tax handling",
        body: "Ethiopian tax rules and compliant receipts calculated at settlement.",
        icon: Calculator,
      },
      {
        title: "Daily reports",
        body: "Sales, payments, occupancy and stock movement ready to audit.",
        icon: PieChart,
      },
      {
        title: "ERP and accounting link",
        body: "Daily settlements can feed BelTech ERP and accounting records.",
        icon: LayoutDashboard,
      },
      {
        title: "User roles",
        body: "Front desk, kitchen, cashier and manager access kept separate.",
        icon: Shield,
      },
      {
        title: "Recipe costing",
        body: "Ingredient usage and item costs tracked against every sale.",
        icon: Boxes,
      },
      {
        title: "Table management",
        body: "Table status and room-service orders visible to staff in real time.",
        icon: Clock,
      },
    ],
    flow: {
      heading: "The Yes POS workflow",
      intro: "From check-in or table order to settlement, stock update and room readiness.",
      steps: [
        { title: "Check in or open a table", body: "Assign a room or start a restaurant order.", icon: Building2 },
        { title: "Take the order", body: "Add items from the POS or post a room-service charge.", icon: Wallet },
        { title: "Prepare in the kitchen", body: "Tickets reach the kitchen and move through preparation status.", icon: Clock },
        { title: "Settle payment", body: "Cashier closes the folio or table with a tax-compliant receipt.", icon: Shield },
        { title: "Update rooms and stock", body: "Housekeeping gets the room; inventory records item usage.", icon: Boxes },
        { title: "Review daily reports", body: "Sales, payments, occupancy and stock movement are ready to audit.", icon: PieChart },
      ],
    },
    hideBottomCta: true,
  },
};

const ProductDetail = () => {
  const { slug } = useParams();
  const location = useLocation();
  const [product, setProduct] = useState<ProductPage | undefined>();
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const normalizedSlug = (slug || "").toLowerCase().trim();
    const curated = curatedProductDetails[normalizedSlug];

    const applySeo = (match?: Product) => {
      const staticSeo = curated ? resolvePageSeo(location.pathname) : undefined;
      if (staticSeo && !staticSeo.noindex) {
        applyPageSeo(staticSeo, location.pathname);
      } else if (match) {
        applyPageSeo(productSeoFromProduct(match, location.pathname), location.pathname);
      }
    };

    const resolveProductPage = (match?: Product): ProductPage | undefined => {
      if (curated) {
        return {
          ...curated,
          spotlight:
            curated.spotlight ??
            (curated.image
              ? {
                  kicker: curated.kicker,
                  title: curated.title,
                  body: curated.summary,
                  image: curated.image,
                  imageAlt: `${curated.title} product overview`,
                }
              : undefined),
        };
      }

      if (!match) return undefined;

      const parsedModules: ProductModule[] = (match.modules || "")
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line, index) => {
          const parts = line.split(/:(.+)/);
          const title = parts[0]?.trim() || `Module ${index + 1}`;
          const body = parts[1]?.trim() || parts[0]?.trim();
          return { title, body, icon: defaultModuleIcons[index % defaultModuleIcons.length] };
        });

      const parsedFlow = (match.flow || "").trim()
        ? {
            heading: `The ${match.title} flow`,
            intro: "One connected path through your core operational lifecycle.",
            steps: (match.flow || "")
              .split("\n")
              .filter((line) => line.trim().length > 0)
              .map((line, index) => {
                const parts = line.split(/:(.+)/);
                const title = parts[0]?.trim() || `Step ${index + 1}`;
                const body = parts[1]?.trim() || parts[0]?.trim();
                return { title, body, icon: defaultModuleIcons[index % defaultModuleIcons.length] };
              }),
          }
        : parsedModules.length >= 3
        ? {
            heading: `The ${match.title} flow`,
            intro: "One connected path through your core operational workflow.",
            steps: parsedModules.slice(0, 5).map((module) => ({
              title: module.title,
              body: module.body,
              icon: module.icon,
            })),
          }
        : undefined;

      const image = resolveImageUrl(match.imageUrl);
      return {
        title: match.title,
        kicker: match.kicker || "Enterprise software engineered for high-performance operations",
        summary: match.description || "",
        detail: match.detail || "",
        image,
        modules: parsedModules,
        flow: parsedFlow,
        spotlight: {
          kicker: match.kicker || "Product",
          title: match.title,
          body: match.description || "",
          image,
          imageAlt: match.title,
        },
      };
    };

    if (!slug) {
      if (active) setLoading(false);
      return () => {
        active = false;
      };
    }

    if (curated) {
      setProduct(resolveProductPage());
      applySeo();
      setLoading(false);
    }

    getProducts()
      .then((items: Product[]) => {
        if (!active || !Array.isArray(items)) return;

        // Find backend product matching slug, link, or id
        const match = items.find((p) => {
          const pId = (p._id || p.id || "").toLowerCase();
          const pLink = (p.link || "").toLowerCase().replace(/^\/products\//, "").replace(/^\//, "");
          const pTitleSlug = (p.title || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");

          return (
            pId === normalizedSlug ||
            pLink === normalizedSlug ||
            pTitleSlug === normalizedSlug ||
            p.link === `/products/${slug}` ||
            p.link === slug
          );
        });

        if (match || !curated) {
          const page = resolveProductPage(match);
          if (active) setProduct(page);
          applySeo(match);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f8fb] px-4 pb-20 pt-32 text-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-3 border-gray-300 border-t-[#0078B7] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f3f8fb] px-4 pb-20 pt-32 text-gray-800">
        <div className="site-shell">
          <h1 className="text-3xl font-bold text-gray-900">This product is not listed.</h1>
          <Link to="/#products" className="mt-6 inline-flex items-center gap-2 font-semibold text-[#0078B7]">
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const rawDetail = product.detail || "";
  const hasHtml = isHtmlContent(rawDetail);
  const detailHtml = hasHtml ? sanitizeBlogHtml(rawDetail) : "";
  const detailParagraphs = !hasHtml && rawDetail.trim()
    ? rawDetail
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-white text-gray-800 antialiased">
      <section className="relative overflow-hidden bg-[#f3f8fb] pt-28">
        <div className="pointer-events-none absolute -left-24 top-28 h-72 w-72 rounded-full bg-[#0078B7]/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 top-48 h-80 w-80 rounded-full bg-[#2B9AD4]/20" aria-hidden="true" />
        <div className="site-wide relative pb-20 pt-4">
          <Link to="/#products" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0078B7]">
            <ArrowLeft className="h-4 w-4" />
            Back to products
          </Link>
          <div className="mx-auto mt-10 max-w-3xl text-center">
            <h1 className="text-5xl font-bold tracking-tight text-gray-900 md:text-6xl">{product.title}</h1>
            <p className="mt-4 text-xl font-medium text-[#0078B7]">{product.kicker}</p>
            <p className="mt-5 text-lg leading-relaxed text-gray-600">{product.summary}</p>
          </div>
          <div className="relative mx-auto mt-14 max-w-3xl">
            <div className="absolute inset-x-8 top-8 h-44 rounded-[2.75rem] bg-[#0078B7] md:inset-x-16" aria-hidden="true" />
            <div
              className="relative flex min-h-72 items-center justify-center rounded-[2rem] bg-white px-8 py-10 shadow-[0_28px_70px_rgba(0,70,110,0.14)]"
              style={product.imageBackground ? { backgroundColor: product.imageBackground } : undefined}
            >
              <img
                src={resolveImageUrl(product.image)}
                alt={product.imageAlt ?? `${product.title} product overview`}
                width="1200"
                height="700"
                className="max-h-60 w-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = humanResource;
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {product.modules && product.modules.length > 0 ? (
        <section className="py-20">
          <div className="site-wide">
            <h2 className="text-center text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">One system</h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-lg text-gray-600">The modules this product is built around.</p>
            <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-4">
              {product.modules.map((module, index) => {
                const Icon = module.icon;
                return (
                  <article key={module.title} className="text-center">
                    <div className="mx-auto w-fit transition duration-300 hover:-translate-y-1">
                      <AppMark icon={Icon} tone={tones[index % tones.length]} />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-gray-900">{module.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{module.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {[product.spotlight, product.companion].some(Boolean) ? (
        <section className="bg-white py-8">
          <div className="site-wide space-y-8">
            {[product.spotlight, product.companion].filter(Boolean).map((panel) => (
              <div key={panel!.kicker} className="grid min-h-[480px] items-stretch overflow-hidden rounded-[2rem] bg-[#f3f8fb] sm:min-h-[560px] lg:grid-cols-2">
                <div
                  className={`relative min-h-[480px] bg-white sm:min-h-[560px] ${panel!.flip ? "order-2 lg:order-2" : ""}`}
                  style={panel!.imageBackground ? { backgroundColor: panel!.imageBackground } : undefined}
                >
                  <img
                    src={resolveImageUrl(panel!.image)}
                    alt={panel!.imageAlt}
                    width="1200"
                    height="800"
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full ${
                      panel!.imageFit === "contain"
                        ? "bg-white p-8 object-contain sm:p-8"
                        : "object-cover"
                    }`}
                    style={{ objectPosition: panel!.objectPosition ?? "center" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = humanResource;
                    }}
                  />
                </div>
                <div className={`flex min-h-80 flex-col justify-center px-8 py-12 sm:min-h-96 lg:px-12 lg:py-16 ${panel!.flip ? "order-1 lg:order-1" : ""}`}>
                  <p className="text-sm font-bold tracking-wide text-[#0078B7]">{panel!.kicker}</p>
                  <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-gray-900 md:text-4xl lg:text-5xl">
                    {panel!.title}
                    {panel!.titleAccent ? <span className="text-[#0078B7]"> {panel!.titleAccent}</span> : null}
                  </h2>
                  <p className="mt-4 max-w-xl text-lg leading-relaxed text-gray-600">{panel!.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {product.companion ? (
        <section className="bg-white py-8">
          <div className="site-wide space-y-8">
            <div className="grid min-h-[480px] items-stretch overflow-hidden rounded-[2rem] bg-[#f3f8fb] lg:grid-cols-2">
              <div className="relative min-h-[480px] sm:min-h-[560px] bg-white">
                <img
                  src={resolveImageUrl("/assets/homepage/payroll_report.png")}
                  alt="Payroll report"
                  width="1200"
                  height="800"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-contain sm:p-8"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = humanResource;
                  }}
                />
              </div>
              <div
                className="flex min-h-80 flex-col justify-center px-8 py-12 sm:min-h-96 lg:px-12 lg:py-16 order-2 lg:order-2"
              >
                <p className="text-sm font-bold tracking-wide text-[#0078B7]">HR reporting</p>
                <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-gray-900 md:text-4xl lg:text-5xl">
                  Payroll report preview
                </h2>
                <p className="mt-4 max-w-xl text-lg leading-relaxed text-gray-600">
                  Sample payslip and payroll report generated from approved attendance punches, Ethiopian tax bands, pension deductions and bank settlement.
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {product.flow ? (
        <section className="bg-[#f3f8fb] py-20">
          <div className="site-wide">
            <h2 className="text-center text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">{product.flow.heading}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-600">{product.flow.intro}</p>
            <ol className="mx-auto mt-16 max-w-5xl">
              {product.flow.steps.map((step, index) => {
                const Icon = step.icon;
                const last = index === product.flow!.steps.length - 1;
                return (
                  <li key={step.title} className="flex gap-5">
                    <div className="flex w-14 shrink-0 flex-col items-center">
                      <div className="transition duration-300 hover:-translate-y-1">
                        <AppMark icon={Icon} tone={tones[index % tones.length]} size="sm" />
                      </div>
                      {last ? null : <div className="my-2 w-px flex-1 bg-[#0078B7]/25" aria-hidden="true" />}
                    </div>
                    <div className={`min-w-0 flex-1 ${last ? "pb-0" : "pb-10"}`}>
                      <p className="text-sm font-bold text-[#0078B7]">Step {index + 1}</p>
                      <h3 className="mt-1 text-xl font-bold text-gray-900">{step.title}</h3>
                      <p className="mt-2 max-w-xl text-base leading-relaxed text-gray-600">{step.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : null}

      {product.more ? (
        <section className="bg-[#f3f8fb] py-20">
          <div className="site-wide">
            <h2 className="text-center text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">{product.more.heading ?? "Expand as you grow"}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-600">{product.more.intro}</p>
            <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {product.more.items.map((item, index) => (
                <li key={item.title} className="text-center">
                  <div className="mx-auto w-fit">
                    <AppMark icon={item.icon} tone={tones[index % tones.length]} size="sm" />
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-snug text-gray-900">{item.title}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* In-Depth Product Deep Dive & Architecture (Configured via the Rich Studio Editor) */}
      {(product.deepDiveCards?.length || detailHtml || detailParagraphs.length > 0) && (
        <section className="border-t border-gray-100 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-12 text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-[#0078B7]">
                Deep Dive & Technical Details
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 md:text-5xl">
                Inside {product.title}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                {product.deepDiveCards?.length
                  ? product.deepDiveIntro ?? "A closer look at the connected capabilities behind this product."
                  : "Explore comprehensive specifications, architecture workflows, and integration guides."}
              </p>
            </div>

            {product.deepDiveCards?.length ? (
              <>
                <div className="grid gap-6 md:grid-cols-2">
                  {product.deepDiveCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <article
                        key={card.title}
                        className="group rounded-[1.75rem] border border-gray-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#0078B7]/30 hover:shadow-lg"
                      >
                        <div className="flex items-start gap-5">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8f4fb] text-[#0078B7] transition group-hover:bg-[#0078B7] group-hover:text-white">
                            <Icon className="h-6 w-6" strokeWidth={1.75} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{card.title}</h3>
                            <p className="mt-3 text-base leading-relaxed text-gray-600">{card.body}</p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="mt-8 flex flex-col gap-5 rounded-[1.75rem] bg-[#0078B7] px-8 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10">
                  <div>
                    <h3 className="text-2xl font-bold">Connected to the rest of your operations</h3>
                    <p className="mt-2 max-w-2xl text-base text-white/85">
                      Sales, payments, stock and room activity can feed BelTech ERP and accounting records without retyping daily settlements.
                    </p>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0078B7] transition hover:bg-[#e8f4fb]"
                  >
                    Request a walkthrough
                  </Link>
                </div>
              </>
            ) : (
              <div className="rounded-3xl border border-gray-100 bg-[#fcfdfd] p-6 shadow-xs sm:p-12">
                {detailHtml ? (
                  <div
                    className="blog-content leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: detailHtml }}
                  />
                ) : (
                  <div className="blog-content space-y-6 leading-relaxed">
                    {detailParagraphs.map((p, idx) => (
                      <p key={idx} className="text-lg leading-relaxed text-gray-700">
                        {p}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {!product.hideBottomCta ? (
        <section
          className="relative py-20 text-white"
          style={{
            backgroundImage: `url(${above_the_footer})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0078B7] to-[#005C8A] opacity-50" />
          <div className="site-shell relative z-10 text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Let's discuss your project.</h2>
            <p className="mx-auto mb-8 max-w-3xl text-xl font-normal">
              Based in Addis Ababa, BelTech helps businesses put ERP, corporate training, automation, and custom software into daily operations.
            </p>
            <Button
              size="lg"
              className="bg-[#0078B7] px-8 py-3 text-lg text-white hover:bg-[#005C8A]"
              asChild
            >
              <a href="/contact">
              Contact the team
              </a>
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default ProductDetail;
