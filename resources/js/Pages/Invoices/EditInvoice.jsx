import { useEffect, useMemo, useState } from "react";
import { useForm, usePage } from "@inertiajs/react";
import toast, { Toaster } from "react-hot-toast";
import Navigation from "../../Components/Navigation";

export default function EditInvoice({
    invoice,
    plants,
    customers,
    settings,
}) {
    const { auth, flash } = usePage().props;
    const user = auth.user;

    const [taxRate, setTaxRate] = useState(
        Number(invoice.tax_rate ?? settings?.default_tax_rate ?? 20)
    );

    const [discount, setDiscount] = useState(
        Number(invoice.discount ?? 0)
    );

    const [currency, setCurrency] = useState(
        invoice.currency ?? settings?.default_currency ?? "MAD"
    );

    const [logoPreview, setLogoPreview] = useState(
        invoice.logo_url || settings?.logo_url || null
    );

    const { data, setData, put, processing, errors } = useForm({
        number: invoice.number || "",
        date: invoice.date || "",
        due_date: invoice.due_date || "",
        status: invoice.status || "Unpaid",
        currency: invoice.currency || "MAD",
        notes: invoice.notes || "",

        customer: {
            name: invoice.customer?.name || "",
            email: invoice.customer?.email || "",
            address: invoice.customer?.address || "",
        },

        invoice_items:
            invoice.invoice_items?.map((item) => ({
                id: item.id,
                plant_id: item.plant_id,
                description: item.description,
                quantity: Number(item.quantity),
                unit: item.unit,
                unit_price: Number(item.unit_price),
                tax_rate: Number(item.tax_rate || 0),
            })) || [],

        subtotal: invoice.subtotal || 0,
        tax_rate: invoice.tax_rate || 0,
        discount: invoice.discount || 0,
        total: invoice.total || 0,

        logo: null,
        _method: "PUT",
    });

    useEffect(() => {
        if (flash?.success) toast.success(flash.success);
        if (flash?.error) toast.error(flash.error);
    }, [flash]);

    const subtotal = useMemo(() => {
        return data.invoice_items.reduce(
            (sum, item) =>
                sum +
                Number(item.quantity) *
                    Number(item.unit_price),
            0
        );
    }, [data.invoice_items]);

    const taxAmount = (subtotal * taxRate) / 100;
    const discountAmount = (subtotal * discount) / 100;
    const total = subtotal + taxAmount - discountAmount;

    useEffect(() => {
        setData((prev) => ({
            ...prev,
            subtotal,
            tax_rate: taxRate,
            discount,
            total,
            currency,
        }));
    }, [subtotal, taxRate, discount, total, currency]);

    const handleSubmit = (e) => {
        e.preventDefault();

        put(`/invoices/${invoice.id}`, {
            forceFormData: true,
            onSuccess: () => {
                toast.success("Invoice updated successfully");
            },
            onError: () => {
                toast.error("Failed to update invoice");
            },
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navigation />
            <Toaster />

            <div className="max-w-4xl mx-auto px-4 pb-10">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold">
                            Edit Invoice
                        </h1>
                    </div>

                   <form onSubmit={handleSubmit} encType="multipart/form-data">
                                           {/* Number + Logo */}
                                           <div className="grid md:grid-cols-2 gap-4 mb-6">
                                               <div className="space-y-2">
                                                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Invoice Number</label>
                                                   <div className="relative">
                                                       <input
                                                           value={data.number}
                                                           onChange={e => setData("number", e.target.value)}
                                                           className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 transition-all"
                                                           placeholder="INV-2026-0001"
                                                           required
                                                       />
                                                       <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">#</span>
                                                   </div>
                                                   {errors.number && <p className="text-sm text-red-600">{errors.number}</p>}
                                               </div>
                   
                                               <div className="space-y-2">
                                                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Company Logo</label>
                                                   <label className="flex flex-col items-center justify-center min-h-[100px] border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                                                       <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                                                       {logoPreview ? (
                                                           <div className="relative p-2">
                                                               <img src={logoPreview} alt="Logo" className="w-20 h-20 rounded-lg object-cover shadow-sm border border-gray-200 dark:border-gray-600" />
                                                               <button type="button" onClick={e => { e.preventDefault(); removeLogo(); }} className="absolute -top-1 -right-1 p-1 bg-red-500 rounded-full hover:bg-red-600 transition-colors">
                                                                   <FiX className="w-3 h-3 text-white" />
                                                               </button>
                                                           </div>
                                                       ) : (
                                                           <div className="flex flex-col items-center p-4 text-center">
                                                               <FiUpload className="w-8 h-8 text-gray-400 mb-2" />
                                                               <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">Upload logo</span>
                                                               <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 2MB</p>
                                                           </div>
                                                       )}
                                                   </label>
                                               </div>
                                           </div>
                   
                                           {/* Dates */}
                                           <div className="grid md:grid-cols-2 gap-4 mb-6">
                                               <div>
                                                   <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Invoice Date</label>
                                                   <input type="date" value={data.date} onChange={e => setData("date", e.target.value)}
                                                       className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" required />
                                                   {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
                                               </div>
                                               <div>
                                                   <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Due Date</label>
                                                   <input type="date" value={data.due_date} onChange={e => setData("due_date", e.target.value)}
                                                       className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" required />
                                                   {errors.due_date && <p className="mt-1 text-sm text-red-600">{errors.due_date}</p>}
                                               </div>
                                           </div>
                   
                                           {/* Bill From / To */}
                                           <div className="grid md:grid-cols-2 gap-6 mb-6">
                                               <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                   <h3 className="font-bold mb-3 text-gray-800 dark:text-gray-100">Bill From</h3>
                                                   <div className="space-y-2">
                                                       <input value={user?.name || ""} readOnly className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 cursor-not-allowed" />
                                                       <input type="email" value={user?.email || ""} readOnly className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 cursor-not-allowed" />
                                                       <textarea value={settings?.company_address || ""} readOnly rows="3" className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 cursor-not-allowed" />
                                                   </div>
                                               </div>
                   
                                               <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                   <div className="flex justify-between items-center mb-3">
                                                       <h3 className="font-bold text-gray-800 dark:text-gray-100">Bill To</h3>
                                                       {customers.length > 0 && (
                                                           <select onChange={e => { const c = customers.find(c => c.id === Number(e.target.value)); if (c) selectCustomer(c); }}
                                                               className="text-xs border border-gray-200 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                                               <option value="">Select existing...</option>
                                                               {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                                           </select>
                                                       )}
                                                   </div>
                                                   <div className="space-y-2">
                                                       <input value={data.customer.name} onChange={e => setData(prev => ({ ...prev, customer: { ...prev.customer, name: e.target.value } }))}
                                                           className="w-full p-2 border rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200" placeholder="Customer Name" required />
                                                       {errors["customer.name"] && <p className="text-sm text-red-600">{errors["customer.name"]}</p>}
                                                       <input type="email" value={data.customer.email} onChange={e => setData(prev => ({ ...prev, customer: { ...prev.customer, email: e.target.value } }))}
                                                           className="w-full p-2 border rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200" placeholder="Customer Email" />
                                                       <textarea value={data.customer.address} onChange={e => setData(prev => ({ ...prev, customer: { ...prev.customer, address: e.target.value } }))}
                                                           rows="3" className="w-full p-2 border rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200" placeholder="Customer Address" />
                                                   </div>
                                               </div>
                                           </div>
                   
                                           {/* Items */}
                                           <div className="mb-6">
                                               <div className="flex justify-between items-center mb-4">
                                                   <h3 className="font-bold text-gray-800 dark:text-gray-100">Items</h3>
                                                   <button type="button" onClick={addItem}
                                                       className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1 transition text-sm">
                                                       <FiPlus /> Add Item
                                                   </button>
                                               </div>
                   
                                               {/* Plant search popup */}
                                               {showPlants && (
                                                   <div className="mb-4 p-3 border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                       <div className="flex items-center gap-2 mb-3">
                                                           <FiSearch className="text-gray-400" />
                                                           <input
                                                               autoFocus
                                                               value={plantSearch}
                                                               onChange={e => setPlantSearch(e.target.value)}
                                                               placeholder="Search plant products..."
                                                               className="flex-1 outline-none bg-transparent text-gray-800 dark:text-gray-200 text-sm"
                                                           />
                                                           <button type="button" onClick={() => setShowPlants(false)} className="text-gray-400 hover:text-red-500">
                                                               <FiX />
                                                           </button>
                                                       </div>
                                                       <div className="max-h-48 overflow-y-auto space-y-1">
                                                           {filteredPlants.length === 0 ? (
                                                               <p className="text-sm text-gray-500 text-center py-2">No plants found</p>
                                                           ) : filteredPlants.map(plant => (
                                                               <button key={plant.id} type="button"
                                                                   onClick={() => selectPlant(plant, activeItemIdx)}
                                                                   className="w-full flex justify-between items-center px-3 py-2 text-sm bg-white dark:bg-gray-700 rounded hover:bg-green-100 dark:hover:bg-green-800 transition-colors text-left">
                                                                   <div>
                                                                       <span className="font-medium text-gray-800 dark:text-gray-200">{plant.name}</span>
                                                                       {plant.sku && <span className="ml-2 text-gray-400 text-xs">#{plant.sku}</span>}
                                                                       {plant.category && <span className="ml-2 text-xs text-green-600 dark:text-green-400">{plant.category}</span>}
                                                                   </div>
                                                                   <span className="text-green-600 dark:text-green-400 font-medium">{Number(plant.unit_price).toFixed(2)} {currency}</span>
                                                               </button>
                                                           ))}
                                                       </div>
                                                   </div>
                                               )}
                   
                                               {/* Column headers */}
                                               <div className="hidden md:grid grid-cols-12 gap-2 mb-2 px-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                                                   <div className="col-span-5">Description</div>
                                                   <div className="col-span-2">Qty</div>
                                                   <div className="col-span-2">Unit</div>
                                                   <div className="col-span-2">Unit Price</div>
                                                   <div className="col-span-1"></div>
                                               </div>
                   
                                               {data.invoice_items.map((item, index) => (
                                                   <div key={item.id || index} className="grid grid-cols-12 gap-2 mb-3 items-center">
                                                       <div className="col-span-12 md:col-span-5 relative">
                                                           <input
                                                               value={item.description}
                                                               onChange={e => handleItemChange(item.id, "description", e.target.value)}
                                                               placeholder="Description or plant name"
                                                               className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 pr-8"
                                                               required
                                                           />
                                                           <button
                                                               type="button"
                                                               title="Pick from plants"
                                                               onClick={() => { setActiveItemIdx(item.id); setShowPlants(true); setPlantSearch(""); }}
                                                               className="absolute right-2 top-1/2 -translate-y-1/2 text-green-500 hover:text-green-700"
                                                           >
                                                               🌿
                                                           </button>
                                                           {errors[`invoice_items.${index}.description`] && (
                                                               <p className="mt-1 text-sm text-red-600">{errors[`invoice_items.${index}.description`]}</p>
                                                           )}
                                                       </div>
                                                       <div className="col-span-4 md:col-span-2">
                                                           <input type="number" min="0.01" step="0.01" value={item.quantity}
                                                               onChange={e => handleItemChange(item.id, "quantity", e.target.value)}
                                                               className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                                               required />
                                                       </div>
                                                       <div className="col-span-4 md:col-span-2">
                                                           <select value={item.unit} onChange={e => handleItemChange(item.id, "unit", e.target.value)}
                                                               className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                                                               {["piece", "kg", "pot", "tray", "bunch", "unit"].map(u => (
                                                                   <option key={u} value={u}>{u}</option>
                                                               ))}
                                                           </select>
                                                       </div>
                                                       <div className="col-span-3 md:col-span-2">
                                                           <input type="number" min="0" step="0.01" value={item.unit_price}
                                                               onChange={e => handleItemChange(item.id, "unit_price", e.target.value)}
                                                               placeholder="0.00"
                                                               className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                                               required />
                                                       </div>
                                                       <div className="col-span-1 flex justify-center">
                                                           <button type="button" onClick={() => removeItem(item.id)}
                                                               className="text-red-400 hover:text-red-600 transition-colors">
                                                               <FiTrash2 size={18} />
                                                           </button>
                                                       </div>
                                                       {/* Line total display */}
                                                       <div className="col-span-12 md:hidden text-right text-sm text-gray-500 dark:text-gray-400 -mt-1">
                                                           Subtotal: {(item.quantity * item.unit_price).toFixed(2)} {currency}
                                                       </div>
                                                   </div>
                                               ))}
                                           </div>
                   
                                           {/* Notes */}
                                           <div className="mb-6">
                                               <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                                               <textarea value={data.notes} onChange={e => setData("notes", e.target.value)}
                                                   rows="3" className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                                                   placeholder="Additional notes..." />
                                           </div>
                   
                                           {/* Tax, Discount, Currency, Status */}
                                           <div className="grid md:grid-cols-2 gap-4 mb-6">
                                               <div>
                                                   <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Tax Rate (%)</label>
                                                   <div className="relative">
                                                       <input type="number" min="0" max="100" value={taxRate || ""}
                                                           onChange={e => setTaxRate(Number(e.target.value))}
                                                           className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
                                                       <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                                                   </div>
                                               </div>
                                               <div>
                                                   <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Discount (%)</label>
                                                   <div className="relative">
                                                       <input type="number" min="0" max="100" value={discount || ""}
                                                           onChange={e => setDiscount(Number(e.target.value))}
                                                           className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" />
                                                       <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                                                   </div>
                                               </div>
                                               <div>
                                                   <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Currency</label>
                                                   <select value={currency} onChange={e => setCurrency(e.target.value)}
                                                       className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500">
                                                       {currencies.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
                                                   </select>
                                               </div>
                                               <div>
                                                   <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                                                   <select value={data.status} onChange={e => setData("status", e.target.value)}
                                                       className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500">
                                                       {invoiceStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                                   </select>
                                               </div>
                                           </div>
                   
                                           {/* Summary */}
                                           <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg mb-6">
                                               <div className="flex justify-between mb-2 text-gray-800 dark:text-gray-100">
                                                   <span>Subtotal:</span>
                                                   <span>{subtotal.toFixed(2)} {currency}</span>
                                               </div>
                                               <div className="flex justify-between mb-2 text-gray-800 dark:text-gray-100">
                                                   <span>Tax ({taxRate}%):</span>
                                                   <span>+{taxAmount.toFixed(2)} {currency}</span>
                                               </div>
                                               <div className="flex justify-between mb-4 text-gray-800 dark:text-gray-100">
                                                   <span>Discount ({discount}%):</span>
                                                   <span>-{discountAmount.toFixed(2)} {currency}</span>
                                               </div>
                                               <div className="flex justify-between font-bold text-lg border-t pt-4 text-gray-800 dark:text-gray-100">
                                                   <span>Total:</span>
                                                   <span className="text-green-600 dark:text-green-400">{total.toFixed(2)} {currency}</span>
                                               </div>
                                           </div>
                   
                                           {/* Actions */}
                                           <div className="flex gap-3 flex-wrap">
                                               <button type="button" onClick={() => window.history.back()}
                                                   className="px-6 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-300 dark:hover:bg-gray-500 transition">
                                                   Cancel
                                               </button>
                                               <button type="submit" disabled={processing}
                                                   className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed">
                                                   {processing ? "Creating..." : "Create Invoice"}
                                               </button>
                                           </div>
                                       </form>
                </div>
            </div>
        </div>
    );
}