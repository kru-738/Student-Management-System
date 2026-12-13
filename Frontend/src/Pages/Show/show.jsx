import { useEffect, useState } from "react";
import "./show.css";

const API = `${import.meta.env.VITE_API_URL || "https://onrender.com"}/api/students`;

// Change these to your college details
const COLLEGE_NAME = "M.S.Bidve College of Engineering, Latur";
const COLLEGE_SUB = "Dr.Babasaheb Ambedkar Technology University, Lonere";
const EXAM_NAME = "Annual Examination Result";
const MAX_MARKS = 100;   // maximum marks per subject
const PASS_MARKS = 35;   // minimum marks to pass a subject

function Show() {

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("");
    const [student, setStudent] = useState(null);      // selected student's grade card
    const [generatingRoll, setGeneratingRoll] = useState(null);
    const [remark, setRemark] = useState("");
    const [remarkLoading, setRemarkLoading] = useState(false);
    const [remarkError, setRemarkError] = useState("");


    // Load the student list when the page opens
    useEffect(() => {
        const loadStudents = async () => {
            try {
                const response = await fetch(API);

                if (!response.ok) {
                    throw new Error("Failed to load students");
                }

                const data = await response.json();
                setStudents(data);

            } catch (err) {
                console.error(err);
                setError("Could not load the student list. Is the server running?");
            } finally {
                setLoading(false);
            }
        };

        loadStudents();
    }, []);

    // Fetch full details (with marks) and show the grade card
    const generateGradeCard = async (rollNo) => {

        setGeneratingRoll(rollNo);

        try {
            const response = await fetch(`${API}/roll/${rollNo}`);

            if (!response.ok) {
                throw new Error("Student not found");
            }

            const data = await response.json();
            setStudent(data);
            setRemark("");
            setRemarkError("");
            window.scrollTo(0, 0);

        } catch (err) {
            console.error(err);
            alert("Could not generate the grade card");
        } finally {
            setGeneratingRoll(null);
        }
    };

    const generateRemark = async () => {
        setRemarkLoading(true);
        setRemarkError("");

        try{
            const response = await fetch(`${API}/roll/${student.rollNo}/remark`);

            if(!response.ok)
            {
                throw new Error("Remark Request Failed");
            }

            const data = await response.json();
            setRemark(data.remark);
        }catch(err)
        {
            console.log(err);
            setRemarkError("Could not generate remark. Please try again.");
        }finally{
            setRemarkLoading(false);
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

    const passed = student
        ? student.marks.every((m) => m.marks >= PASS_MARKS)
        : false;

    return (
        <div className="show-page">

            <header className="portal-bar no-print">
                <h1>Student Portal</h1>
            </header>

            <main className="portal-main">

                {/* ---------- Student list ---------- */}
                {!student && (
                    <section className="list-panel">

                        <div className="list-head">
                            <h2>Students</h2>
                            <input
                                type="text"
                                placeholder="Filter by name or roll number"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            />
                        </div>

                        {loading && <p className="list-state">Loading students...</p>}

                        {error && <p className="list-state error">{error}</p>}

                        {!loading && !error && visibleStudents.length === 0 && (
                            <p className="list-state">No students found.</p>
                        )}

                        {!loading && !error && visibleStudents.length > 0 && (
                            <div className="table-scroll">
                                <table className="student-table">
                                    <thead>
                                        <tr>
                                            <th>Roll No</th>
                                            <th>Name</th>
                                            <th>Standard</th>
                                            <th>Division</th>
                                            <th>Grade Card</th>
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
                                                        className="view-btn"
                                                        onClick={() => generateGradeCard(s.rollNo)}
                                                        disabled={generatingRoll === s.rollNo}
                                                    >
                                                        {generatingRoll === s.rollNo
                                                            ? "Generating..."
                                                            : "Generate Grade Card"}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </section>
                )}

                {/* ---------- Grade card ---------- */}
                {student && (
                    <>
                        <div className="ms-actions no-print">
                            <button className="btn-outline" onClick={() => {setStudent(null); setRemark(""); setRemarkError("");}}>
                                Back to list
                            </button>

                            <button className="btn-outline"
                                onClick={generateRemark}
                                disabled={remarkLoading}
                                >{remarkLoading ? "Generating Remark..."
                                    : remark
                                    ? "Regenerate Remark"
                                    : "Generate Remark"
                                }
                            </button>
                            <button className="btn-gold" onClick={() => window.print()}>
                                Print / Save as PDF
                            </button>
                        </div>

                        <article className="marksheet">

                            <header className="ms-header">
                                <div className="ms-crest">LOGO</div>
                                <div className="ms-title">
                                    <h2>{COLLEGE_NAME}</h2>
                                    <p>{COLLEGE_SUB}</p>
                                    <h3>{EXAM_NAME}</h3>
                                </div>
                            </header>

                            <dl className="ms-details">
                                <div><dt>Student Name</dt><dd>{student.name}</dd></div>
                                <div><dt>Roll No</dt><dd>{student.rollNo}</dd></div>
                                <div><dt>Standard</dt><dd>{student.standard}</dd></div>
                                <div><dt>Division</dt><dd>{student.division}</dd></div>
                            </dl>

                            <table className="ms-table">
                                <thead>
                                    <tr>
                                        <th>Sr. No.</th>
                                        <th>Subject</th>
                                        <th>Max Marks</th>
                                        <th>Marks Obtained</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {student.marks.map((mark, index) => (
                                        <tr key={index}>
                                            <td>{index + 1}</td>
                                            <td>{mark.subjectName}</td>
                                            <td>{MAX_MARKS}</td>
                                            <td>{mark.marks}</td>
                                            <td>
                                                <span className={mark.marks >= PASS_MARKS ? "pass" : "fail"}>
                                                    {mark.marks >= PASS_MARKS ? "Pass" : "Fail"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan="2">Total</td>
                                        <td>{student.marks.length * MAX_MARKS}</td>
                                        <td>{student.totalMarks}</td>
                                        <td></td>
                                    </tr>
                                </tfoot>
                            </table>

                            <div className="ms-result">
                                <div><span>Percentage</span><strong>{student.percentage}%</strong></div>
                                <div><span>Grade</span><strong>{student.grade}</strong></div>
                                <div>
                                    <span>Result</span>
                                    <strong className={passed ? "pass" : "fail"}>
                                        {passed ? "PASS" : "FAIL"}
                                    </strong>
                                </div>
                            </div>
                                {remark && (
                                <div className="ms-remark">
                                    <h4>Remarks</h4>
                                    <p>{remark}</p>
                                </div>
                            )}

                            {remarkError && <p className="remark-error no-print">{remarkError}</p>}

                            <footer className="ms-footer">
                                <div>
                                    <p>Date: {new Date().toLocaleDateString("en-GB")}</p>
                                    <p className="ms-note">
                                        This is a computer-generated provisional result.
                                    </p>
                                </div>
                                <div className="ms-sign">
                                    <span></span>
                                    <p>Controller of Examinations</p>
                                </div>
                            </footer>

                        </article>
                    </>
                )}

            </main>
        </div>
    );
}

export default Show;
