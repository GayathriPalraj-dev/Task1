import { useEffect, useMemo, useState } from "react";
import { useCustomer } from "../context/CustomerContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5010/api";

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}

export default function CustomerList({ onEdit, selectedCustomer, notify }) {
  const { customers, setCustomers, deleteCustomer } = useCustomer();
  const [filters, setFilters] = useState({
    search: "", branchName: "", customerState: "", customerCountry: "", paymentMode: "",
  });

  async function refresh() {
    try {
      setCustomers(await api("/customers"));
    } catch (error) {
      notify(error.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const visible = useMemo(
    () => customers.filter((customer) =>
      customer.customerName.toLowerCase().includes(filters.search.toLowerCase()) &&
      (!filters.branchName || customer.branchName === filters.branchName) &&
      (!filters.customerState || customer.customerState === filters.customerState) &&
      (!filters.customerCountry || customer.customerCountry === filters.customerCountry) &&
      (!filters.paymentMode || customer.paymentMode === filters.paymentMode),
    ),
    [customers, filters],
  );

  const choices = (key) => [...new Set(customers.map((customer) => customer[key]).filter(Boolean))].sort();

  async function remove(customer) {
    if (!window.confirm("Are you sure you want to delete?")) return;
    try {
      await api(`/customers/${customer._id}`, { method: "DELETE" });
      deleteCustomer(customer._id);
      if (selectedCustomer?._id === customer._id) onEdit(null);
      notify("Customer deleted successfully.");
    } catch (error) {
      notify(error.message);
    }
  }

  return (
    <section className="card records">
      <div className="records-title">
        <div>
          <h2>Customer Records</h2>
          <p>Search and filter customer accounts</p>
        </div>
        <button className="muted" type="button" onClick={refresh}>↻ Refresh</button>
      </div>
      <div className="filters">
        <label className="search">
          ⌕{" "}
          <input placeholder="Search by customer name..." value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
        </label>
        {[["branchName", "All Branches"], ["customerState", "All States"], ["customerCountry", "All Countries"]].map(([key, label]) => (
          <select key={key} value={filters[key]} onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}>
            <option value="">{label}</option>
            {choices(key).map((value) => <option key={value}>{value}</option>)}
          </select>
        ))}
        <select value={filters.paymentMode} onChange={(event) => setFilters((current) => ({ ...current, paymentMode: event.target.value }))}>
          <option value="">All Payment Modes</option>
          {["CREDIT", "CASH", "ONLINE"].map((value) => <option key={value}>{value}</option>)}
        </select>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>{["S.No", "Branch Name", "Customer Name", "Username", "Customer Code", "State", "Country", "Contact Person", "PAN Number", "GST Number", "Credit Limit", "Payment Mode", "Actions"].map((title) => <th key={title}>{title}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((customer, index) => (
              <tr key={customer._id}>
                <td>{String(index + 1).padStart(2, "0")}</td>
                <td><span className="tag">{customer.branchName}</span></td>
                <td className="name">{customer.customerName}</td>
                <td>{customer.username}</td>
                <td>{customer.customerCode}</td>
                <td>{customer.customerState}</td>
                <td>{customer.customerCountry}</td>
                <td>{customer.contactPerson || "—"}</td>
                <td>{customer.panNumber || "—"}</td>
                <td><span className="gst">{customer.gstNumber}</span></td>
                <td>{Number(customer.creditLimit || 0).toLocaleString()}</td>
                <td><span className="payment">{customer.paymentMode}</span></td>
                <td className="row-actions">
                  <button title="Edit" type="button" onClick={() => onEdit(customer)}>✎</button>
                  <button title="Delete" type="button" onClick={() => remove(customer)}>⌫</button>
                </td>
              </tr>
            ))}
            {!visible.length && (
              <tr><td className="empty" colSpan="13"><strong>No customers found</strong><span>Add a customer or adjust your search filters.</span></td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>Showing {visible.length} of {customers.length} records</span>
        <span>Passwords are kept private</span>
      </div>
    </section>
  );
}
