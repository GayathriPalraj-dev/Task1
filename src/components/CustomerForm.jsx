import { useEffect, useState } from "react";
import { useCustomer } from "../context/CustomerContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5010/api";
const blank = {
  branchName: "", customerName: "", customerCountry: "", customerCode: "",
  customerState: "", city: "", address: "", customerPincode: "",
  companyName: "", panNumber: "", gstNumber: "", username: "", password: "",
  gstBillStatus: "YES", contactPerson: "", operationEmail: "", contactNumber: "",
  paymentMode: "CREDIT", creditLimit: "",
};
const fields = [
  ["branchName", "Branch Name", true], ["customerName", "Customer Name", true],
  ["customerCountry", "Customer Country", true], ["customerCode", "Customer Code", true],
  ["customerState", "Customer State", true], ["city", "City", true],
  ["address", "Address"], ["customerPincode", "Customer Pincode"],
  ["companyName", "Company Name", true], ["panNumber", "PAN Number"],
  ["gstNumber", "GST Number", true], ["username", "Username", true],
  ["password", "Password", true], ["gstBillStatus", "GST Bill Status"],
  ["contactPerson", "Contact Person"], ["operationEmail", "Operation Email"],
  ["contactNumber", "Contact Number"], ["paymentMode", "Payment Mode"],
];

async function api(path, options = {}) {
  const response = await fetch(`${
API
  }${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

export default function CustomerForm({ selectedCustomer, onClear, notify }) {
  const { addCustomer, updateCustomer } = useCustomer();
  const [form, setForm] = useState(blank);
  const [showPassword, setShowPassword] = useState(false);
  const selected = selectedCustomer?._id || "";

  useEffect(() => {
    setForm(selectedCustomer ? { ...blank, ...selectedCustomer } : blank);
    setShowPassword(false);
  }, [selectedCustomer]);

  const change = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  function cancel() {
    setForm(blank);
    setShowPassword(false);
    onClear();
  }

  async function save(event) {
    event.preventDefault();
    if (fields.some(([key, , required]) => required && !String(form[key] || "").trim())) {
      notify("Please fill all required fields.");
      return;
    }

    const payload = {
      ...form,
      gstNumber: form.gstNumber.trim().toUpperCase(),
      creditLimit: Number(form.creditLimit || 0),
    };
    try {
      if (selected) {
        const updatedCustomer = await api(`/customers/${selected}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        updateCustomer(selected, updatedCustomer);
        notify("Customer updated successfully.");
      } else {
        const savedCustomer = await api("/customers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        addCustomer(savedCustomer);
        notify("Customer saved successfully.");
      }
      cancel();
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <section className="card">
      <div className="card-title">
        <div>
          <b className="plus">＋</b>
          <div>
            <h2>{selected ? "Edit Customer" : "Add Customer"}</h2>
            <p>Enter the customer details below</p>
          </div>
        </div>
        <small>* Required fields</small>
      </div>
      <form onSubmit={save}>
        <div className="form-grid">
          {fields.map(([key, label, required]) => (
            <label className="field" key={key}>
              <span>{label}{required && <em> *</em>}</span>
              {key === "gstBillStatus" || key === "paymentMode" ? (
                <select name={key} value={form[key]} onChange={change}>
                  {(key === "paymentMode" ? ["CREDIT", "CASH", "ONLINE"] : ["YES", "NO"]).map((value) => <option key={value}>{value}</option>)}
                </select>
              ) : key === "address" ? (
                <textarea name={key} value={form[key]} onChange={change} />
              ) : (
                <div className={key === "password" ? "password-box" : ""}>
                  <input
                    name={key}
                    type={key === "password" && !showPassword ? "password" : key === "operationEmail" ? "email" : "text"}
                    value={form[key] || ""}
                    onChange={change}
                  />
                  {key === "password" && (
                    <button type="button" onClick={() => setShowPassword(!showPassword)}>◉</button>
                  )}
                </div>
              )}
            </label>
          ))}
          <label className="field">
            <span>Credit Limit</span>
            <input type="number" min="0" value={form.creditLimit} onChange={(event) => setForm((current) => ({ ...current, creditLimit: event.target.value }))} />
          </label>
        </div>
        <div className="form-footer">
          <div className="actions">
            <button type="button" className="muted" onClick={cancel}>Cancel</button>
            <button className="primary">{selected ? "Update Customer" : "Save Customer"}</button>
          </div>
        </div>
      </form>
    </section>
  );
}
