import { useEffect, useRef, useState } from "react";
import "./update.css";

const API = `${import.meta.env.VITE_API_URL || "https://onrender.com"}/api/students`;
const MAX_MARKS = 100;

const ordinal = (n) => ({ 1: "1st", 2: "2nd", 3: "3rd" }[n] || `${n}th`);

// Same grading scale as the backend (used only for the live preview)
const gradeFor = (p) =>
    p >= 90 ? "A+" : p >= 80 ? "A" : p >= 70 ? "B" : p >= 60 ? "C" : p >= 50 ? "D" : "F";

// Returns { errors, hasErrors }
const validate = (s) => {
    const errors = { marks: {} };

    const name = String(s.name).trim();
    if (!name) {
        errors.name = "Enter the student's name";
    } else if (name.length < 2 || !/^[\p{L}\p{M} .'-]+$/u.test(name)) {
        errors.name = "Enter a valid name using letters only";
    }

    if (!s.standard) errors.standard = "Select a standard";
    if (!s.division) errors.division = "Select a division";

    s.marks.forEach((m, i) => {
        if (m.marks === "" || m.marks === null) {
            errors.marks[i] = "Required";
        } else {
            const n = Number(m.marks);
            if (Number.isNaN(n) || n < 0 || n > MAX_MARKS) {
                errors.marks[i] = `0 to ${MAX_MARKS}`;
            }
        }
    });

    const hasErrors =
        !!(errors.name || errors.standard || errors.division) ||
        Object.keys(errors.marks).length > 0;

    return { errors, hasErrors };
};

// Used to detect unsaved changes
const snapshot = (s) =>
    JSON.stringify({
        name: s.name,
        standard: String(s.standard),
        division: s.division,
        marks: s.marks.map((m) => [m.subjectName, String(m.marks)])
    });

function Update() {

    // Student list
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [filter, setFilter] = useState("");

    // Search by roll number
    const [rollNo, setRollNo] = useState("");
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    // Editing
    const [student, setStudent] = useState(null);    // what is being edited
    const [original, setOriginal] = useState(null);  // last saved version
    const [errors, setErrors] = useState({ marks: {} });
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [loadingRoll, setLoadingRoll] = useState(null);
    const [updatedCount, setUpdatedCount] = useState(0);
    const [toast, setToast] = useState(null);

    const editRef = useRef(null);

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

    // Fetch one student (with marks) and open the editor
    const fetchStudent = async (roll) => {
        const response = await fetch(`${API}/roll/${roll}`);

        if (response.status === 404) throw new Error("notfound");
        if (!response.ok) throw new Error("server");

        const data = await response.json();

        setStudent(data);
        setOriginal(data);
        setErrors({ marks: {} });
        setFormError("");

        setTimeout(() => {
            editRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
    };

    const searchStudent = async () => {

        if (!rollNo) {
            setSearchError("Enter a roll number to search");
            return;
        }

        setSearching(true);
        setSearchError("");

        try {
            await fetchStudent(rollNo);

        } catch (error) {
            console.error(error);
            setStudent(null);
            setOriginal(null);
            setSearchError(
                error.message === "notfound"
                    ? `No student found with roll number ${rollNo}`
                    : "Could not reach the server. Please try again."
            );
        } finally {
            setSearching(false);
        }
    };

    // Edit button in the list
    const editFromList = async (roll) => {
        setLoadingRoll(roll);

        try {
            await fetchStudent(roll);
            setRollNo(String(roll));
            setSearchError("");

        } catch (error) {
            console.error(error);
            setToast({ type: "error", text: "Could not load that student. Please try again." });
        } finally {
            setLoadingRoll(null);
        }
    };

    const updateField = (field, value) => {
        setStudent((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const updateMark = (index, value) => {
        setStudent((prev) => ({
            ...prev,
            marks: prev.marks.map((m, i) => (i === index ? { ...m, marks: value } : m))
        }));
        setErrors((prev) => ({ ...prev, marks: { ...prev.marks, [index]: undefined } }));
    };

    const resetChanges = () => {
        setStudent(original);
        setErrors({ marks: {} });
        setFormError("");
    };

    const closeEditor = () => {
        setStudent(null);
        setOriginal(null);
        setErrors({ marks: {} });
        setFormError("");
    };

    const saveChanges = async () => {

        const { errors: found, hasErrors } = validate(student);
        setErrors(found);

        if (hasErrors) {
            setFormError("Please fix the highlighted fields and try again.");
            return;
        }

        setFormError("");
        setSaving(true);

        try {
            const response = await fetch(`${API}/roll/${student.rollNo}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: String(student.name).trim(),
                    standard: Number(student.standard),
                    division: student.division,
                    marks: student.marks.map((m) => ({
                        subjectName: m.subjectName,
                        marks: Number(m.marks)
                    }))
                })
            });

            if (!response.ok) {
                throw new Error("Update failed");
            }

            const data = await response.json();
            console.log("Student updated:", data);

            setStudent(data);
            setOriginal(data);

            // Keep the list below in sync
            setStudents((prev) =>
                prev.map((s) => (s.rollNo === data.rollNo ? { ...s, ...data } : s))
            );

            setUpdatedCount((c) => c + 1);
            setToast({
                type: "success",
                text: `${data.name} (Roll No ${data.rollNo}) was updated.`
            });

        } catch (error) {
            console.error(error);
            setFormError("Failed to update the student. Please try again.");
        } finally {
            setSaving(false);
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

    const dirty = student && original && snapshot(student) !== snapshot(original);

    // Live preview of the totals while editing
    const total = student
        ? student.marks.reduce((sum, m) => sum + (Number(m.marks) || 0), 0)
        : 0;
    const maxTotal = student ? student.marks.length * MAX_MARKS : 0;
    const percentage = maxTotal ? (total / maxTotal) * 100 : 0;

    return (
        <div className="upd-page">

            {/* ---------- Header ---------- */}
            <div className="upd-header">
                <div className="upd-header-icon">✏️</div>

                <div className="upd-header-text">
                    <span className="upd-badge">Student Portal</span>
                    <h2>Update Student</h2>
                    <p>Search a student by roll number or pick one from the list to edit their details and marks</p>
                </div>
            </div>

            {toast && (
                <div className={`upd-toast ${toast.type}`} role="status">
                    {toast.type === "success" ? "✅ " : "⚠️ "}
                    {toast.text}
                </div>
            )}

            {/* ---------- Stats ---------- */}
            <div className="upd-stats">
                <div className="upd-stat">
                    <span className="upd-stat-icon">👥</span>
                    <div>
                        <strong>{loading ? "-" : students.length}</strong>
                        <p>Total students</p>
                    </div>
                </div>

                <div className="upd-stat">
                    <span className="upd-stat-icon">🏫</span>
                    <div>
                        <strong>{loading ? "-" : standardsCount}</strong>
                        <p>Standards</p>
                    </div>
                </div>

                <div className="upd-stat">
                    <span className="upd-stat-icon">✅</span>
                    <div>
                        <strong>{updatedCount}</strong>
                        <p>Updated this session</p>
                    </div>
                </div>
            </div>

            {/* ---------- Search ---------- */}
            <section className="upd-card">

                <div className="upd-card-head">
                    <h3>Find a student</h3>
                    <p>Enter a roll number to open their record</p>
                </div>

                <div className="upd-search-row">
                    <input
                        type="number"
                        placeholder="Enter roll number"
                        value={rollNo}
                        onChange={(e) => setRollNo(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && searchStudent()}
                    />

                    <button
                        className="upd-btn upd-btn-primary"
                        onClick={searchStudent}
                        disabled={searching}
                    >
                        {searching ? "Searching..." : "🔍 Search"}
                    </button>
                </div>

                {searchError && <p className="upd-field-error">{searchError}</p>}

                {!student && !searchError && (
                    <div className="upd-placeholder">
                        Search a roll number, or choose Edit on a student in the list below.
                    </div>
                )}

            </section>

            {/* ---------- Edit form ---------- */}
            {student && (
                <section className="upd-card upd-edit" ref={editRef}>

                    <div className="upd-edit-head">
                        <div className="upd-avatar">
                            {String(student.name).charAt(0).toUpperCase() || "?"}
                        </div>

                        <div className="upd-edit-title">
                            <h3>Edit student</h3>
                            <div className="upd-chips">
                                <span>Roll No {student.rollNo}</span>
                                {dirty && <span className="upd-unsaved">Unsaved changes</span>}
                            </div>
                        </div>

                        <button className="upd-close" onClick={closeEditor} aria-label="Close editor">
                            ✕
                        </button>
                    </div>

                    {formError && <div className="upd-banner error">{formError}</div>}

                    <div className="upd-grid">

                        <div className="upd-group upd-name">
                            <label htmlFor="upd-name">Student Name</label>
                            <input
                                id="upd-name"
                                type="text"
                                className={errors.name ? "has-error" : ""}
                                value={student.name}
                                onChange={(e) => updateField("name", e.target.value)}
                            />
                            {errors.name && <span className="upd-field-error">{errors.name}</span>}
                        </div>

                        <div className="upd-group">
                            <label htmlFor="upd-standard">Standard</label>
                            <select
                                id="upd-standard"
                                className={errors.standard ? "has-error" : ""}
                                value={student.standard}
                                onChange={(e) => updateField("standard", e.target.value)}
                            >
                                <option value="" disabled>Select</option>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                    <option key={n} value={n}>{ordinal(n)}</option>
                                ))}
                            </select>
                            {errors.standard && <span className="upd-field-error">{errors.standard}</span>}
                        </div>

                        <div className="upd-group">
                            <label htmlFor="upd-division">Division</label>
                            <select
                                id="upd-division"
                                className={errors.division ? "has-error" : ""}
                                value={student.division}
                                onChange={(e) => updateField("division", e.target.value)}
                            >
                                <option value="" disabled>Select</option>
                                {["A", "B", "C", "D"].map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                            {errors.division && <span className="upd-field-error">{errors.division}</span>}
                        </div>

                    </div>

                    <h4 className="upd-section-title">📚 Marks</h4>

                    <table className="upd-marks-table">
                        <thead>
                            <tr>
                                <th>Subject</th>
                                <th>Marks Obtained</th>
                                <th>Maximum</th>
                            </tr>
                        </thead>
                        <tbody>
                            {student.marks.map((mark, index) => (
                                <tr key={mark.subjectName}>
                                    <td>{mark.subjectName}</td>
                                    <td>
                                        <input
                                            type="number"
                                            min="0"
                                            max={MAX_MARKS}
                                            className={errors.marks[index] ? "has-error" : ""}
                                            value={mark.marks}
                                            onChange={(e) => updateMark(index, e.target.value)}
                                            aria-label={`${mark.subjectName} marks`}
                                        />
                                        {errors.marks[index] && (
                                            <span className="upd-field-error">{errors.marks[index]}</span>
                                        )}
                                    </td>
                                    <td className="upd-max">{MAX_MARKS}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="upd-preview">
                        <div>
                            <span>Total</span>
                            <strong>{total} / {maxTotal}</strong>
                        </div>
                        <div>
                            <span>Percentage</span>
                            <strong>{percentage.toFixed(1)}%</strong>
                        </div>
                        <div>
                            <span>Grade</span>
                            <strong>{gradeFor(percentage)}</strong>
                        </div>
                    </div>

                    <div className="upd-actions">
                        <button
                            className="upd-btn upd-btn-outline"
                            onClick={resetChanges}
                            disabled={!dirty || saving}
                        >
                            Reset
                        </button>

                        <button
                            className="upd-btn upd-btn-primary"
                            onClick={saveChanges}
                            disabled={!dirty || saving}
                        >
                            {saving ? "Saving..." : "💾 Save Changes"}
                        </button>
                    </div>

                </section>
            )}

            {/* ---------- All students ---------- */}
            <section className="upd-card">

                <div className="upd-card-head upd-list-head">
                    <div>
                        <h3>All students</h3>
                        <p>Or pick a student to edit directly</p>
                    </div>

                    <input
                        type="text"
                        placeholder="Filter by name or roll number"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>

                {loading && <p className="upd-state">Loading students...</p>}

                {listError && <p className="upd-state error">{listError}</p>}

                {!loading && !listError && visibleStudents.length === 0 && (
                    <p className="upd-state">
                        {students.length === 0 ? "No students registered yet." : "No students match your filter."}
                    </p>
                )}

                {!loading && !listError && visibleStudents.length > 0 && (
                    <div className="upd-table-scroll">
                        <table className="upd-table">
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
                                    <tr
                                        key={s.rollNo}
                                        className={student && student.rollNo === s.rollNo ? "active" : ""}
                                    >
                                        <td>{s.rollNo}</td>
                                        <td>{s.name}</td>
                                        <td>{s.standard}</td>
                                        <td>{s.division}</td>
                                        <td>
                                            <button
                                                className="upd-btn upd-btn-ghost"
                                                onClick={() => editFromList(s.rollNo)}
                                                disabled={loadingRoll === s.rollNo}
                                            >
                                                {loadingRoll === s.rollNo ? "Opening..." : "Edit"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </section>

        </div>
    );
}

export default Update;
