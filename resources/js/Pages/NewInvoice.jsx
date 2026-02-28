import React, { useEffect, useState } from "react";
import { useForm, usePage } from "@inertiajs/react";

function NewInvoice() {
    const { auth } = usePage().props;
    const user = auth.user;

    const [taxRate, setTaxRate] = useState(0);
    const [discount, setDiscount] = useState(0);
    const [query, setQuery] = useState("");
    const [plants, setPlants] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [activeItemId, setActiveItemId] = useState(null); // Track which item is being searched

    useEffect(() => {
        if (query.length < 1) {
            setPlants([]);
            return;
        }

        const delayDebounce = setTimeout(() => {
            axios
                .get("/plants/search?q=" + query)
                .then((res) => {
                    setPlants(res.data);
                    setShowDropdown(true);
                })
                .catch((error) => {
                    console.error("Error searching plants:", error);
                });
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [query]);

    const handleSelect = (plant) => {
        // Update the active item with the selected plant data
        if (activeItemId) {
            handleItemChange(activeItemId, "description", plant.name);
            handleItemChange(activeItemId, "unit_price", plant.price);
        }
        setQuery("");
        setPlants([]);
        setShowDropdown(false);
        setActiveItemId(null);
    };

    const { data, setData, post } = useForm({
        number: `INV-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().split("T")[0],
        due_date: new Date().toISOString().split("T")[0],
        user_id: user?.id,
        customer: {
            name: "",
            email: "",
            address: "",
        },
        invoice_items: [
            {
                id: Date.now(),
                description: "",
                quantity: 1,
                unit_price: 0,
            },
        ],
        notes: "",
        tax_rate: 0,
        discount: 0,
        currency: "MAD",
        template_name: "classic",
        logo: null,
        background_logo: null,
    });

    const subtotal = data.invoice_items.reduce(
        (sum, item) =>
            sum +
            (Number(item.quantity) || 0) *
                (Number(item.unit_price) || 0),
        0
    );

    const taxAmount = (subtotal * taxRate) / 100;
    const discountAmount = (subtotal * discount) / 100;
    const total = subtotal + taxAmount - discountAmount;

    useEffect(() => {
        setData((prev) => ({
            ...prev,
            tax_rate: taxRate,
            discount: discount,
        }));
    }, [taxRate, discount]);

    const handleItemChange = (id, field, value) => {
        setData((prev) => ({
            ...prev,
            invoice_items: prev.invoice_items.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
            ),
        }));
    };

    const addItem = () => {
        setData((prev) => ({
            ...prev,
            invoice_items: [
                ...prev.invoice_items,
                {
                    id: Date.now(),
                    description: "",
                    quantity: 1,
                    unit_price: 0,
                },
            ],
        }));
    };

    const removeItem = (id) => {
        setData((prev) => ({
            ...prev,
            invoice_items: prev.invoice_items.filter(
                (item) => item.id !== id
            ),
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/invoices");
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="grid md:grid-cols-2 gap-6">

                {/* ================= LEFT SIDE FORM ================= */}
                <div className="bg-white p-6 rounded shadow">
                    <h1 className="text-2xl font-bold mb-6">
                        Create Invoice
                    </h1>

                    <form onSubmit={handleSubmit}>

                        {/* Invoice Number */}
                        <input
                            value={data.number}
                            onChange={(e) =>
                                setData("number", e.target.value)
                            }
                            className="w-full p-2 border rounded mb-4"
                        />

                        {/* Theme Selector */}
                        <select
                            value={data.template_name}
                            onChange={(e) =>
                                setData("template_name", e.target.value)
                            }
                            className="w-full p-2 border rounded mb-4"
                        >
                            <option value="classic">Classic</option>
                            <option value="modern">Modern</option>
                            <option value="minimal">Minimal</option>
                        </select>

                        {/* Logo Upload */}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                setData("logo", e.target.files[0])
                            }
                            className="mb-4"
                        />

                        {/* Background Logo Upload */}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                setData(
                                    "background_logo",
                                    e.target.files[0]
                                )
                            }
                            className="mb-4"
                        />

                        {/* Customer Info */}
                        <input
                            placeholder="Customer Name"
                            value={data.customer.name}
                            onChange={(e) =>
                                setData(
                                    "customer.name",
                                    e.target.value
                                )
                            }
                            className="w-full p-2 border rounded mb-2"
                        />

                        <input
                            placeholder="Customer Email"
                            value={data.customer.email}
                            onChange={(e) =>
                                setData(
                                    "customer.email",
                                    e.target.value
                                )
                            }
                            className="w-full p-2 border rounded mb-2"
                        />

                        {/* Items */}
                        {data.invoice_items.map((item) => (
                            <div key={item.id} className="flex gap-2 mb-2">
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        value={activeItemId === item.id ? query : item.description}
                                        onChange={(e) => {
                                            setQuery(e.target.value);
                                            setActiveItemId(item.id);
                                            handleItemChange(item.id, "description", e.target.value);
                                        }}
                                        onFocus={() => {
                                            setActiveItemId(item.id);
                                            setQuery(item.description);
                                        }}
                                        className="w-full p-2 border rounded"
                                        placeholder="Search or enter description..."
                                    />

                                    {showDropdown && activeItemId === item.id && plants.length > 0 && (
                                        <div className="absolute bg-white border w-full mt-1 max-h-48 overflow-y-auto z-50 shadow-lg">
                                            {plants.map((plant) => (
                                                <div
                                                    key={plant.id}
                                                    onClick={() => handleSelect(plant)}
                                                    className="p-2 hover:bg-gray-100 cursor-pointer flex justify-between"
                                                >
                                                    <span>{plant.name}</span>
                                                    <span className="text-sm text-gray-500">
                                                        {plant.price} MAD
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) =>
                                        handleItemChange(
                                            item.id,
                                            "quantity",
                                            e.target.value
                                        )
                                    }
                                    className="w-20 p-2 border rounded"
                                    min="1"
                                />
                                <input
                                    type="number"
                                    value={item.unit_price}
                                    onChange={(e) =>
                                        handleItemChange(
                                            item.id,
                                            "unit_price",
                                            e.target.value
                                        )
                                    }
                                    className="w-24 p-2 border rounded"
                                    min="0"
                                    step="0.01"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        removeItem(item.id)
                                    }
                                    className="text-red-500 hover:text-red-700"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={addItem}
                            className="mb-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                        >
                            Add Item
                        </button>

                        {/* Tax & Discount */}
                        <input
                            type="number"
                            placeholder="Tax %"
                            value={taxRate}
                            onChange={(e) =>
                                setTaxRate(Number(e.target.value))
                            }
                            className="w-full p-2 border rounded mb-2"
                            min="0"
                            step="0.1"
                        />

                        <input
                            type="number"
                            placeholder="Discount %"
                            value={discount}
                            onChange={(e) =>
                                setDiscount(Number(e.target.value))
                            }
                            className="w-full p-2 border rounded mb-4"
                            min="0"
                            step="0.1"
                        />

                        <button 
                            type="submit"
                            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
                        >
                            Save Invoice
                        </button>
                    </form>
                </div>

                {/* ================= RIGHT SIDE PREVIEW ================= */}
                <InvoicePreview
                    data={data}
                    subtotal={subtotal}
                    taxAmount={taxAmount}
                    discountAmount={discountAmount}
                    total={total}
                />
            </div>
        </div>
    );
}

function InvoicePreview({
    data,
    subtotal,
    taxAmount,
    discountAmount,
    total,
}) {
    const themeStyles = {
        classic: "bg-white text-black border border-gray-200",
        modern: "bg-gray-900 text-white",
        minimal: "bg-gray-50 text-gray-800",
    };

    return (
        <div
            className={`relative p-6 rounded shadow ${themeStyles[data.template_name]}`}
        >
            {data.background_logo && (
                <img
                    src={URL.createObjectURL(data.background_logo)}
                    className="absolute inset-0 w-full h-full object-contain opacity-10 pointer-events-none"
                    alt="Background"
                />
            )}

            <div className="flex justify-between mb-4 relative z-10">
                <h2 className="text-xl font-bold">
                    INVOICE #{data.number}
                </h2>

                {data.logo && (
                    <img
                        src={URL.createObjectURL(data.logo)}
                        className="w-16 h-16 object-contain"
                        alt="Logo"
                    />
                )}
            </div>

            <div className="mb-4 relative z-10">
                <p className="font-semibold">Bill To:</p>
                <p>{data.customer.name || "—"}</p>
                <p>{data.customer.email || "—"}</p>
                <p>{data.customer.address || "—"}</p>
            </div>

            <table className="w-full text-sm mb-4 relative z-10">
                <thead>
                    <tr className="border-b">
                        <th className="text-left">Description</th>
                        <th className="text-right">Qty</th>
                        <th className="text-right">Price</th>
                        <th className="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {data.invoice_items.map((item) => (
                        <tr key={item.id}>
                            <td>{item.description || "—"}</td>
                            <td className="text-right">{item.quantity}</td>
                            <td className="text-right">{item.unit_price} {data.currency}</td>
                            <td className="text-right">
                                {(item.quantity * item.unit_price).toFixed(2)} {data.currency}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="text-right relative z-10 space-y-1">
                <p>Subtotal: {subtotal.toFixed(2)} {data.currency}</p>
                <p>Tax ({data.tax_rate}%): +{taxAmount.toFixed(2)} {data.currency}</p>
                <p>Discount ({data.discount}%): -{discountAmount.toFixed(2)} {data.currency}</p>
                <p className="font-bold text-lg border-t pt-2 mt-2">
                    Total: {total.toFixed(2)} {data.currency}
                </p>
            </div>
        </div>
    );
}

export default NewInvoice;