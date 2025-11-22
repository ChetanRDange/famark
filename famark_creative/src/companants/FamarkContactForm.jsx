import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:3001/api";

export default function FamarkContactForm() {
    const [sid, setSid] = useState(() => {
        return localStorage.getItem('famark_sessionId') || "";
    });
    const [domain, setDomain] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [fname, setFname] = useState("");
    const [lname, setLname] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState(() => {
        return localStorage.getItem('famark_sessionId') ? "Logged in automatically from saved session" : "";
    });
    const [showPass, setShowPass] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [editId, setEditId] = useState(null);

    const doLogin = async (e) => {
        e.preventDefault();
        if (!domain || !username || !password) {
            setMsg("All fields required!");
            return;
        }
        setMsg("Logging in...");

        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    DomainName: domain,
                    UserName: username,
                    Password: password
                }),
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                setMsg(data.error || "Login failed!");
            } else {
                setSid(data.sessionId);
                localStorage.setItem('famark_sessionId', data.sessionId);
                setMsg("Login Successful!");
            }
        } catch (error) {
            setMsg("Connection error: " + error.message);
        }
    };

    const saveContact = async (e) => {
        e.preventDefault();
        if (!fname || !lname || !phone || !email) {
            setMsg("All fields required!");
            return;
        }
        setMsg(editId ? "Updating..." : "Saving...");

        try {
            const endpoint = editId ? "/contacts/update" : "/contacts/create";
            const payload = editId
                ? { sessionId: sid, Business_ContactId: editId, FirstName: fname, LastName: lname, Phone: phone, Email: email }
                : { sessionId: sid, FirstName: fname, LastName: lname, Phone: phone, Email: email };

            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                setMsg(data.error || "Operation failed!");
            } else {
                setMsg(editId ? "Contact Updated!" : "Saved! ID: " + data.contactId);
                setFname("");
                setLname("");
                setPhone("");
                setEmail("");
                setEditId(null);
                loadContacts();
            }
        } catch (error) {
            setMsg("Error: " + error.message);
        }
    };

    const loadContacts = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/contacts/list`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId: sid,
                    Columns: "FirstName, LastName, Phone, Email, Business_ContactId",
                    OrderBy: "FirstName"
                }),
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                setMsg(data.error || "Failed to load contacts");
            } else {
                setContacts(data.contacts || []);
                setMsg("Contacts loaded successfully!");
            }
        } catch (error) {
            setMsg("Error loading contacts: " + error.message);
        }
    }, [sid]);

    useEffect(() => {
        if (sid) {
            loadContacts();
        }
    }, [sid, loadContacts]);

    const editContact = (contact) => {
        setEditId(contact.Business_ContactId);
        setFname(contact.FirstName);
        setLname(contact.LastName);
        setPhone(contact.Phone);
        setEmail(contact.Email);
        setMsg("");
    };

    const deleteContact = async (id) => {
        if (!confirm("Delete this contact?")) return;

        try {
            const res = await fetch(`${API_BASE}/contacts/delete`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId: sid,
                    Business_ContactId: id
                }),
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                setMsg(data.error || "Delete failed!");
            } else {
                setMsg("Contact Deleted!");
                loadContacts();
            }
        } catch (error) {
            setMsg("Error: " + error.message);
        }
    };

    const cancelEdit = () => {
        setEditId(null);
        setFname("");
        setLname("");
        setPhone("");
        setEmail("");
        setMsg("");
    };

    const doLogout = () => {
        localStorage.removeItem('famark_sessionId');
        setSid("");
        setContacts([]);
        setFname("");
        setLname("");
        setPhone("");
        setEmail("");
        setEditId(null);
        setMsg("Logged out successfully");
    };

    return (
        <div className="min-h-screen">
            <div className=" shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    {!sid ? (
                        <div className="text-center">
                            <h1 className="text-3xl font-bold text-transparent bg-clip-text  bg-gray-100">
                                Famark Creative
                            </h1>
                        </div>
                    ) : (
                        <div className="flex justify-between  items-center">
                            <h1 className="text-2xl font-bold text-white">Famark Cloud Contact Management</h1>
                            <button
                                onClick={doLogout}
                                className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-2 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {!sid ? (
                    <div className="max-w-md mx-auto">
                        <div className="bg-white/7  rounded-2xl shadow-2xl p-8 animate-fade-in border border-white/20">
                            <h2 className="text-2xl font-bold text-white mb-6 text-center">Sign In</h2>
                            <form onSubmit={doLogin} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-200 mb-2">Domain</label>
                                    <input
                                        className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                        placeholder="company.domain.com"
                                        value={domain}
                                        onChange={(e) => setDomain(e.target.value)}
                                        autoComplete="organization"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-200 mb-2">Username</label>
                                    <input
                                        className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                        placeholder="your.username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        autoComplete="username"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-200 mb-2">Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPass ? "text" : "password"}
                                            className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            autoComplete="current-password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPass(!showPass)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-200 hover:text-white font-medium transition-colors"
                                        >
                                            {showPass ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>
                                <button
                                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
                                    type="submit"
                                >
                                    Sign In
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    <div className={`grid grid-cols-1 ${contacts.length > 0 ? 'lg:grid-cols-3' : ''} gap-6 ${contacts.length === 0 ? 'max-w-md mx-auto' : ''}`}>
                        <div className="lg:col-span-1">
                            <div className="bg-white/8 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/15">
                                <h2 className="text-xl font-bold text-white mb-6">
                                    {editId ? "Edit Contact" : "Add New Contact"}
                                </h2>
                                <form onSubmit={saveContact} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-200 mb-2">First Name</label>
                                        <input
                                            className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-purple-400 focus:ring-4 focus:ring-purple-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                            placeholder="John"
                                            value={fname}
                                            onChange={(e) => setFname(e.target.value)}
                                            autoComplete="given-name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-200 mb-2">Last Name</label>
                                        <input
                                            className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-purple-400 focus:ring-4 focus:ring-purple-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                            placeholder="Doe"
                                            value={lname}
                                            onChange={(e) => setLname(e.target.value)}
                                            autoComplete="family-name"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-200 mb-2">Phone Number</label>
                                        <input
                                            className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-purple-400 focus:ring-4 focus:ring-purple-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                            placeholder="+91 98765 43210"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            autoComplete="tel"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-200 mb-2">Email Address</label>
                                        <input
                                            type="email"
                                            className="w-full px-4 py-3 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-xl focus:border-purple-400 focus:ring-4 focus:ring-purple-500/30 outline-none transition-all duration-300 text-white placeholder-gray-300"
                                            placeholder="john@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            autoComplete="email"
                                        />
                                    </div>
                                    <div className="flex gap-3 pt-2">
                                        <button
                                            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
                                            type="submit"
                                        >
                                            {editId ? "Update" : "Save"}
                                        </button>
                                        {editId && (
                                            <button
                                                type="button"
                                                onClick={cancelEdit}
                                                className="px-6 bg-gray-400 hover:bg-gray-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>

                        {contacts.length > 0 && (
                            <div className="lg:col-span-2">
                                <div className="bg-white/8 backdrop-blur-md rounded-2xl shadow-xl p-6 h-full border border-white/20">
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className="text-xl font-bold text-white">
                                            Contacts ({contacts.length})
                                        </h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[calc(100vh-250px)] overflow-y-auto pr-2">
                                        {contacts.map((c) => (
                                            <div
                                                key={c.Business_ContactId}
                                                className="bg-white/8 backdrop-blur-sm border-2 border-white/30 rounded-xl p-5 hover:border-purple-400 hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300"
                                            >
                                                <div className="mb-4">
                                                    <h4 className="text-lg font-bold text-white mb-2 break-words">
                                                        {c.FirstName} {c.LastName}
                                                    </h4>
                                                    <p className="text-sm text-gray-200 mb-1 break-all">
                                                        <span className="font-semibold">Phone:</span> {c.Phone}
                                                    </p>
                                                    <p className="text-sm text-gray-200 mb-1 break-all">
                                                        <span className="font-semibold">Email:</span> {c.Email}
                                                    </p>
                                                    <p className="text-xs text-gray-300 mt-2">
                                                        ID: {c.Business_ContactId}
                                                    </p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => editContact(c)}
                                                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold py-2 px-4 rounded-lg shadow hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-300"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => deleteContact(c.Business_ContactId)}
                                                        className="flex-1 bg-red-500 hover:bg-red-600 text-white text-sm font-bold py-2 px-4 rounded-lg shadow hover:shadow-md transform hover:-translate-y-0.5 transition-all duration-300"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {msg && (
                    <div className="fixed bottom-8 right-8 max-w-md z-50 animate-fade-in">
                        <div className={`rounded-xl shadow-2xl p-4 border-2 ${msg.includes('error') || msg.includes('failed') || msg.includes('Delete')
                            ? 'bg-red-50 border-red-300 text-red-800'
                            : msg.includes('Success') || msg.includes('Saved') || msg.includes('loaded') || msg.includes('Updated')
                                ? 'bg-green-50 border-green-300 text-green-800'
                                : 'bg-blue-50 border-blue-300 text-blue-800'
                            }`}>
                            <p className="text-sm font-semibold">{msg}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
