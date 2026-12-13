import "./Marksheet.css";

// Change these to your school details
const SCHOOL_NAME = "M.S.Bidve College of Engineering, Latur";
const SCHOOL_SUB = "Latur, Maharashtra";
const EXAM_NAME = "Annual Examination Result";
const MAX_MARKS = 100;   // maximum marks per subject
const PASS_MARKS = 35;   // minimum marks to pass a subject

// Printable grade card.
// `student` is the full student object from the backend (with marks, totalMarks, percentage, grade).
// `actions` is whatever buttons you want shown above the card (they are hidden when printing).
function Marksheet({ student, actions }) {

    const passed = student.marks.every((m) => m.marks >= PASS_MARKS);

    return (
        <div className="marksheet-view">

            <div className="ms-toolbar no-print">{actions}</div>

            <article className="marksheet">

                <header className="ms-header">
                    <div className="ms-crest">LOGO</div>
                    <div className="ms-title">
                        <h2>{SCHOOL_NAME}</h2>
                        <p>{SCHOOL_SUB}</p>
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
                                    <span className={mark.marks >= PASS_MARKS ? "ms-pass" : "ms-fail"}>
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
                        <strong className={passed ? "ms-pass" : "ms-fail"}>
                            {passed ? "PASS" : "FAIL"}
                        </strong>
                    </div>
                </div>

                <footer className="ms-footer">
                    <div>
                        <p>Date: {new Date().toLocaleDateString("en-GB")}</p>
                        <p className="ms-note">
                            This is a computer-generated provisional result.
                        </p>
                    </div>
                    <div className="ms-sign">
                        <span></span>
                        <p>Principal</p>
                    </div>
                </footer>

            </article>
        </div>
    );
}

export default Marksheet;
