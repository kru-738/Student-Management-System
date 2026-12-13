import { useEffect, useState } from "react";
import "./Delete.css";

const API = `${import.meta.env.VITE_API_URL || "https://onrender.com"}/api/students`;


function Delete() {

    // Student list
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [filter, setFilter] = useState("");

    // Search by roll number
    const [rollNo, setRollNo] = useState("");
    const [found, setFound] = useState(null);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    // Delete flow
    const [pendingDelete, setPendingDelete] = useState(null); // student waiting for confirmation
    const [deleting, setDeleting] = useState(false);
    const [deletedCount, setDeletedCount] = useState(0);
    const [toast, setToast] = useState(null);

    // Load all students when the page opens
    useEffect(() => {
        const loadStudents = async () => {
            try {
                const response = await fetch(API);

                if (!response.ok) {
                    throw new Error("Failed to load students");
                }

                setStudents(await response.json());

            } catch (error) {
                console.error(error);
                setListError("Could not load the student list. Is the server running?");
            } finally {
                setLoading(false);
            }
        };

        loadStudents();
    }, []);

    // Hide the toast after a few seconds
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    // Close the confirmation dialog with the Escape key
    useEffect(() => {
        if (!pendingDelete) return;

        const onKey = (e) => {
            if (e.key === "Escape" && !deleting) setPendingDelete(null);
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [pendingDelete, deleting]);

    const searchStudent = async () => {

        if (!rollNo) {
            setFound(null);
            setSearchError("Enter a roll number to search");
            return;
        }

        setSearching(true);
        setSearchError("");

        try {
            const response = await fetch(`${API}/roll/${rollNo}`);

            if (response.status === 404) throw new Error("notfound");
            if (!response.ok) throw new Error("server");

            setFound(await response.json());

        } catch (error) {
            console.error(error);
            setFound(null);
            setSearchError(
                error.message === "notfound"
                    ? `No student found with roll number ${rollNo}`
                    : "Could not found the student with that roll number."
            );
        } finally {
            setSearching(false);
        }
    };

    const confirmDelete = async () => {

        setDeleting(true);

        try {
            const response = await fetch(`${API}/roll/${pendingDelete.rollNo}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Delete failed");
            }

            setStudents((prev) => prev.filter((s) => s.rollNo !== pendingDelete.rollNo));

            if (found && found.rollNo === pendingDelete.rollNo) {
                setFound(null);
                setRollNo("");
            }

            setDeletedCount((c) => c + 1);
            setToast({
                type: "success",
                text: `${pendingDelete.name} (Roll No ${pendingDelete.rollNo}) was deleted.`
            });

        } catch (error) {
            console.error(error);
            setToast({ type: "error", text: "Could not delete the student. Please try again." });
        } finally {
            setDeleting(false);
            setPendingDelete(null);
        }
    };

    const visibleStudents = students.filter((s) => {
        const q = filter.trim().toLowerCase();
        return (
            !q ||
            String(s.name).toLowerCase().includes(q) ||
            String(s.rollNo).includes(q)
        );
    });

    const standardsCount = new Set(students.map((s) => s.standard)).size;

    return (
        <div className="del-page">

            {/* ---------- Header ---------- */}
            <div className="del-header">
                <div className="del-header-icon">🗑️</div>

                <div className="del-header-text">
                    <span className="del-badge">Student Portal</span>
                    <h2>Delete Student</h2>
                    <p>Search a student by roll number or pick one from the list to remove the record</p>
                </div>
            </div>

            {toast && (
                <div className={`del-toast ${toast.type}`} role="status">
                    {toast.type === "success" ? "✅ " : "⚠️ "}
                    {toast.text}
                </div>
            )}

            {/* ---------- Stats ---------- */}
            <div className="del-stats">
                <div className="del-stat">
                    <span className="del-stat-icon">👥</span>
                    <div>
                        <strong>{loading ? "-" : students.length}</strong>
                        <p>Total students</p>
                    </div>
                </div>

                <div className="del-stat">
                    <span className="del-stat-icon">🏫</span>
                    <div>
                        <strong>{loading ? "-" : standardsCount}</strong>
                        <p>Standards</p>
                    </div>
                </div>

                <div className="del-stat">
                    <span className="del-stat-icon">🗑️</span>
                    <div>
                        <strong>{deletedCount}</strong>
                        <p>Deleted this session</p>
                    </div>
                </div>
            </div>

            {/* ---------- Search ---------- */}
            <section className="del-card">

                <div className="del-card-head">
                    <h3>Find a student</h3>
                    <p>Check the details before you delete</p>
                </div>

                <div className="del-search-row">
                    <input
                        type="number"
                        placeholder="Enter roll number"
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && searchStudent()}
                    />

                    <button
                        className="del-btn del-btn-primary"
                        onClick={searchStudent}
                        disabled={searching}
                    >
                        {searching ? "Searching..." : "🔍 Search"}
                    </button>
                </div>

                {searchError && <p className="del-field-error">{searchError}</p>}

                {!found && !searchError && (
                    <div className="del-placeholder">
                        Search a roll number to preview the student here before deleting.
                    </div>
                )}

                {found && (
                    <div className="del-found">

                        <div className="del-found-top">

                            <div className="del-avatar">
                                {String(found.name).charAt(0).toUpperCase()}
                            </div>

                            <div className="del-found-info">
                                <h4>{found.name}</h4>
                                <div className="del-chips">
                                    <span>Roll No {found.rollNo}</span>
                                    <span>Standard {found.standard}</span>
                                    <span>Division {found.division}</span>
                                </div>
                            </div>

                            <button
                                className="del-btn del-btn-danger"
                                onClick={() => setPendingDelete(found)}
                            >
                                🗑️ Delete Student
                            </button>

                        </div>

                        {found.marks && found.marks.length > 0 && (
                            <div className="del-marks">
                                {found.marks.map((m, i) => (
                                    <div key={i} className="del-mark">
                                        <span>{m.subjectName}</span>
                                        <strong>{m.marks}</strong>
                                    </div>
                                ))}
                            </div>
                        )}

                        {found.percentage !== undefined && (
                            <p className="del-found-summary">
                                Total {found.totalMarks} / {found.marks.length * 100}
                                {"  |  "}{found.percentage}%
                                {"  |  "}Grade {found.grade}
                            </p>
                        )}

                    </div>
                )}

            </section>

            {/* ---------- All students ---------- */}
            <section className="del-card">

                <div className="del-card-head del-list-head">
                    <div>
                        <h3>All students</h3>
                        <p>Or delete directly from the list</p>
                    </div>

                    <input
                        type="text"
                        placeholder="Filter by name or roll number"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>

                {loading && <p className="del-state">Loading students...</p>}

                {listError && <p className="del-state error">{listError}</p>}

                {!loading && !listError && visibleStudents.length === 0 && (
                    <p className="del-state">
                        {students.length === 0 ? "No students registered yet." : "No students match your filter."}
                    </p>
                )}

                {!loading && !listError && visibleStudents.length > 0 && (
                    <div className="del-table-scroll">
                        <table className="del-table">
                            <thead>
                                <tr>
                                    <th>Roll No</th>
                                    <th>Name</th>
                                    <th>Standard</th>
                                    <th>Division</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleStudents.map((s) => (
                                    <tr key={s.rollNo}>
                                        <td>{s.rollNo}</td>
                                        <td>{s.name}</td>
                                        <td>{s.standard}</td>
                                        <td>{s.division}</td>
                                        <td>
                                            <button
                                                className="del-btn del-btn-ghost-danger"
                                                onClick={() => setPendingDelete(s)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </section>

            {/* ---------- Confirmation dialog ---------- */}
            {pendingDelete && (
                <div
                    className="del-overlay"
                    onClick={() => !deleting && setPendingDelete(null)}
                >
                    <div
                        className="del-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="del-dialog-title"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="del-dialog-icon">⚠️</div>

                        <h3 id="del-dialog-title">Delete this student?</h3>

                        <p>
                            <strong>{pendingDelete.name}</strong> (Roll No {pendingDelete.rollNo},
                            Standard {pendingDelete.standard}-{pendingDelete.division}) and all their
                            marks will be permanently removed. This cannot be undone.
                        </p>

                        <div className="del-dialog-actions">
                            <button
                                className="del-btn del-btn-outline"
                                onClick={() => setPendingDelete(null)}
                                disabled={deleting}
                                autoFocus
                            >
                                Cancel
                            </button>

                            <button
                                className="del-btn del-btn-danger"
                                onClick={confirmDelete}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Yes, delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Delete;
