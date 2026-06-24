import { useRef } from "react";
import { MdOutlineLocalPrintshop, MdOutlineArrowBack } from "react-icons/md";
import { Link } from "@inertiajs/react";

export default function PrintInvoice({ invoice, settings }) {
    const printRef = useRef();

    const handlePrint = () => window.print();

    const subtotal       = invoice.items?.reduce((s, i) => s + Number(i.quantity) * Number(i.unit_price), 0) || 0;
    const taxAmount      = (subtotal * Number(invoice.tax_rate)) / 100;
    const discountAmount = (subtotal * Number(invoice.discount)) / 100;
    const total          = subtotal + taxAmount - discountAmount;

    const logoUrl = invoice.logo_url || settings?.logo_url || null;

    const statusColor = {
        Paid:    "bg-green-100 text-green-800 border-green-200",
        Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
        Unpaid:  "bg-red-100 text-red-800 border-red-200",
    }[invoice.status] || "bg-gray-100 text-gray-800 border-gray-200";

    return (
        <>
            {/* Screen controls - hidden on print */}
            <div className="print:hidden bg-gray-100 dark:bg-gray-900 min-h-screen py-6 px-4">
                <div className="max-w-4xl mx-auto mb-4 flex items-center gap-3">
                    <Link href={route("invoices.index")} className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors">
                        <MdOutlineArrowBack size={20} /> Back to Invoices
                    </Link>
                    <div className="ml-auto flex gap-3">
                        <Link href={route("invoices.edit", invoice.id)}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium">
                            Edit Invoice
                        </Link>
                        <button onClick={handlePrint}
                            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium shadow-sm">
                            <MdOutlineLocalPrintshop size={18} />
                            Print / Save PDF
                        </button>
                    </div>
                </div>

                {/* Invoice preview card */}
                <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
                    <InvoiceDocument invoice={invoice} settings={settings} logoUrl={logoUrl} statusColor={statusColor} subtotal={subtotal} taxAmount={taxAmount} discountAmount={discountAmount} total={total} />
                </div>
            </div>

            {/* Print-only: full page invoice */}
            <div className="hidden print:block">
                <InvoiceDocument invoice={invoice} settings={settings} logoUrl={logoUrl} statusColor={statusColor} subtotal={subtotal} taxAmount={taxAmount} discountAmount={discountAmount} total={total} />
            </div>

            <style>{`
                @media print {
                    @page { size: A4; margin: 0; }
                    body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                }
            `}</style>
        </>
    );
}

function InvoiceDocument({ invoice, settings, logoUrl, statusColor, subtotal, taxAmount, discountAmount, total }) {
    const companyName    = settings?.company_name    || invoice.user?.name    || "My Company";
    const companyEmail   = settings?.company_email   || invoice.user?.email   || "";
    const companyPhone   = settings?.company_phone   || "";
    const companyAddress = settings?.company_address || "";
    const taxNumber      = settings?.tax_number      || "";

    return (
        <div className="relative bg-white min-h-[297mm] font-sans text-gray-800 p-10 print:p-[15mm]">

            {/* Logo watermark background */}
            {logoUrl && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-xl print:rounded-none">
                    <img
                        src={logoUrl}
                        alt=""
                        aria-hidden="true"
                        className="w-[380px] h-[380px] object-contain select-none"
                        style={{ opacity: 0.04 }}
                    />
                </div>
            )}

            {/* Content above watermark */}
            <div className="relative z-10">

                {/* Header */}
                <div className="flex justify-between items-start mb-10">
                    <div className="flex items-center gap-4">
                        {logoUrl ? (
                            <img src={logoUrl} alt={companyName} className="h-16 w-auto object-contain" />
                        ) : (
                            <div className="w-16 h-16 bg-green-500 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                                {companyName.charAt(0)}
                            </div>
                        )}
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">{companyName}</h2>
                            {companyAddress && <p className="text-sm text-gray-500 mt-0.5">{companyAddress}</p>}
                            {companyEmail && <p className="text-sm text-gray-500">{companyEmail}</p>}
                            {companyPhone && <p className="text-sm text-gray-500">{companyPhone}</p>}
                            {taxNumber && <p className="text-sm text-gray-500">RC/IF: {taxNumber}</p>}
                        </div>
                    </div>

                    <div className="text-right">
                        <div className="flex items-center gap-3 justify-end mb-2">
                            <h1 className="text-3xl font-bold text-green-600">INVOICE</h1>
                            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusColor}`}>
                                {invoice.status}
                            </span>
                        </div>
                        <p className="text-gray-500 text-sm">№ <span className="font-semibold text-gray-700">{invoice.number}</span></p>
                        <div className="mt-2 text-sm text-gray-600 space-y-0.5">
                            <p><span className="text-gray-400">Issue date:</span> {formatDate(invoice.date)}</p>
                            <p><span className="text-gray-400">Due date:</span> <span className="font-medium text-gray-700">{formatDate(invoice.due_date)}</span></p>
                        </div>
                    </div>
                </div>

                {/* Green divider */}
                <div className="h-0.5 bg-gradient-to-r from-green-500 to-green-200 rounded mb-8" />

                {/* Bill From / To */}
                <div className="grid grid-cols-2 gap-8 mb-10">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">From</p>
                        <p className="font-semibold text-gray-800">{companyName}</p>
                        {companyAddress && <p className="text-sm text-gray-600 mt-1">{companyAddress}</p>}
                        {companyEmail && <p className="text-sm text-gray-600">{companyEmail}</p>}
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Bill To</p>
                        <p className="font-semibold text-gray-800">{invoice.customer?.name || "—"}</p>
                        {invoice.customer?.email && <p className="text-sm text-gray-600 mt-1">{invoice.customer.email}</p>}
                        {invoice.customer?.address && <p className="text-sm text-gray-600">{invoice.customer.address}</p>}
                    </div>
                </div>

                {/* Items table */}
                <table className="w-full text-sm mb-8">
                    <thead>
                        <tr className="bg-green-600 text-white">
                            <th className="text-left py-3 px-4 rounded-tl-lg font-medium">#</th>
                            <th className="text-left py-3 px-4 font-medium">Plant / Description</th>
                            <th className="text-right py-3 px-4 font-medium">Qty</th>
                            <th className="text-right py-3 px-4 font-medium">Unit</th>
                            <th className="text-right py-3 px-4 font-medium">Unit Price</th>
                            <th className="text-right py-3 px-4 rounded-tr-lg font-medium">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.items?.map((item, i) => (
                            <tr key={item.id} className={i % 2 === 0 ? "bg-green-50" : "bg-white"}>
                                <td className="py-3 px-4 text-gray-500">{i + 1}</td>
                                <td className="py-3 px-4 font-medium text-gray-800">{item.description}</td>
                                <td className="py-3 px-4 text-right text-gray-700">{item.quantity}</td>
                                <td className="py-3 px-4 text-right text-gray-500 capitalize">{item.unit}</td>
                                <td className="py-3 px-4 text-right text-gray-700">{Number(item.unit_price).toFixed(2)} {invoice.currency}</td>
                                <td className="py-3 px-4 text-right font-semibold text-gray-800">{(Number(item.quantity) * Number(item.unit_price)).toFixed(2)} {invoice.currency}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Totals */}
                <div className="flex justify-end mb-8">
                    <div className="w-72 space-y-2 text-sm">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span>{subtotal.toFixed(2)} {invoice.currency}</span>
                        </div>
                        {Number(invoice.tax_rate) > 0 && (
                            <div className="flex justify-between text-gray-600">
                                <span>Tax ({invoice.tax_rate}%)</span>
                                <span>+{taxAmount.toFixed(2)} {invoice.currency}</span>
                            </div>
                        )}
                        {Number(invoice.discount) > 0 && (
                            <div className="flex justify-between text-gray-600">
                                <span>Discount ({invoice.discount}%)</span>
                                <span className="text-red-500">-{discountAmount.toFixed(2)} {invoice.currency}</span>
                            </div>
                        )}
                        <div className="h-px bg-gray-200 my-2" />
                        <div className="flex justify-between font-bold text-base text-gray-900">
                            <span>Total Due</span>
                            <span className="text-green-600 text-lg">{total.toFixed(2)} {invoice.currency}</span>
                        </div>
                    </div>
                </div>

                {/* Notes */}
                {invoice.notes && (
                    <div className="p-4 bg-gray-50 rounded-lg mb-6 text-sm text-gray-600 border border-gray-100">
                        <p className="font-semibold text-gray-700 mb-1">Notes</p>
                        <p>{invoice.notes}</p>
                    </div>
                )}

                {/* Footer */}
                <div className="h-0.5 bg-gradient-to-r from-green-200 to-green-500 rounded mb-4" />
                <div className="flex justify-between text-xs text-gray-400">
                    <span>Thank you for your business 🌿</span>
                    <span>{companyName} · {companyEmail}</span>
                </div>
            </div>
        </div>
    );
}

function formatDate(dateStr) {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
