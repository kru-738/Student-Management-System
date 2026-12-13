import React, { useState } from 'react'
import Marksheet from './Marksheet'
import './Register.css'

const API = `${import.meta.env.VITE_API_URL || "https://onrender.com"}/api/students`;
const MAX_MARKS = 100
const SUBJECTS = ['Mathematics', 'Science', 'English', 'Marathi', 'Social Science']

const emptyStudent = () => ({
  name: '',
  rollNo: '',
  standard: '',
  division: '',
  marks: SUBJECTS.map((subjectName) => ({ subjectName, marks: '' }))
})

const ordinal = (n) => ({ 1: '1st', 2: '2nd', 3: '3rd' }[n] || `${n}th`)

// Returns { errors, hasErrors }
const validate = (s) => {
  const errors = { marks: {} }

  const name = s.name.trim()
  if (!name) {
    errors.name = "Enter the student's name"
  } else if (name.length < 2 || !/^[\p{L}\p{M} .'-]+$/u.test(name)) {
    errors.name = 'Enter a valid name using letters only'
  }

  if (s.rollNo === '') {
    errors.rollNo = 'Enter the roll number'
  } else if (!Number.isInteger(Number(s.rollNo)) || Number(s.rollNo) <= 0) {
    errors.rollNo = 'Roll number must be a positive whole number'
  }

  if (!s.standard) errors.standard = 'Select a standard'
  if (!s.division) errors.division = 'Select a division'

  s.marks.forEach((m, i) => {
    if (m.marks === '') {
      errors.marks[i] = 'Required'
    } else {
      const n = Number(m.marks)
      if (Number.isNaN(n) || n < 0 || n > MAX_MARKS) {
        errors.marks[i] = `0 to ${MAX_MARKS}`
      }
    }
  })

  const hasErrors =
    !!(errors.name || errors.rollNo || errors.standard || errors.division) ||
    Object.keys(errors.marks).length > 0

  return { errors, hasErrors }
}

function Register() {

  const [student, setStudent] = useState(emptyStudent())
  const [errors, setErrors] = useState({ marks: {} })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [view, setView] = useState('form')           // 'form' | 'success' | 'card'
  const [registered, setRegistered] = useState(null) // basic details of the student just saved
  const [cardStudent, setCardStudent] = useState(null)
  const [loadingCard, setLoadingCard] = useState(false)

  const updateField = (field, value) => {
    setStudent((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const updateMark = (index, value) => {
    setStudent((prev) => ({
      ...prev,
      marks: prev.marks.map((m, i) => (i === index ? { ...m, marks: value } : m))
    }))
    setErrors((prev) => ({ ...prev, marks: { ...prev.marks, [index]: undefined } }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const { errors: found, hasErrors } = validate(student)
    setErrors(found)

    if (hasErrors) {
      setFormError('Please fix the highlighted fields and try again.')
      return
    }

    setFormError('')
    setSubmitting(true)

    const studentData = {
      name: student.name.trim(),
      rollNo: Number(student.rollNo),
      standard: Number(student.standard),
      division: student.division,
      marks: student.marks.map((subject) => ({
        subjectName: subject.subjectName,
        marks: Number(subject.marks)
      }))
    }

    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData)
      })

      if (!response.ok) {
        throw new Error('Failed to register student')
      }

      const data = await response.json()
      console.log('Student registered successfully:', data)

      setRegistered({
        name: studentData.name,
        rollNo: studentData.rollNo,
        standard: studentData.standard,
        division: studentData.division
      })
      setView('success')

    } catch (error) {
      console.error('Error registering student:', error)
      setFormError(
        'Failed to register the student. The roll number may already exist, or the server is not running.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Fetch the saved student (with totals and grade) and show the grade card
  const generateGradeCard = async () => {
    setLoadingCard(true)
    setFormError('')

    try {
      const response = await fetch(`${API}/roll/${registered.rollNo}`)

      if (!response.ok) {
        throw new Error('Student not found')
      }

      setCardStudent(await response.json())
      setView('card')
      window.scrollTo(0, 0)

    } catch (error) {
      console.error(error)
      setFormError('Could not generate the grade card. Please try again.')
    } finally {
      setLoadingCard(false)
    }
  }

  const registerAnother = () => {
    setStudent(emptyStudent())
    setErrors({ marks: {} })
    setFormError('')
    setRegistered(null)
    setCardStudent(null)
    setView('form')
    window.scrollTo(0, 0)
  }

  /* ---------- Grade card view ---------- */
  if (view === 'card' && cardStudent) {
    return (
      <Marksheet
        student={cardStudent}
        actions={
          <>
            <button className="ms-btn ms-btn-outline" onClick={registerAnother}>
              Register Another Student
            </button>
            <button className="ms-btn ms-btn-gold" onClick={() => window.print()}>
              Print / Save as PDF
            </button>
          </>
        }
      />
    )
  }

  return (
    <div className="registration-container">

      <div className="registration-header">

        <div className="header-icon">
          🧑‍🎓
        </div>

        <div className="header-content">
          <span className="header-badge">
            Student Portal
          </span>

          <h2>
            Student Registration
          </h2>

          <p>
            Enter Student's basic information to make the Grade Card
          </p>
        </div>

      </div>


      {/* ---------- After registering: choose what to do next ---------- */}
      {view === 'success' && registered && (
        <div className="registration-card">

          <div className="success-panel">

            <div className="success-icon">✅</div>

            <h3>Student registered successfully</h3>

            <p className="success-sub">
              You can generate the grade card now, or register another student.
            </p>

            <dl className="success-summary">
              <div><dt>Name</dt><dd>{registered.name}</dd></div>
              <div><dt>Roll No</dt><dd>{registered.rollNo}</dd></div>
              <div><dt>Standard</dt><dd>{ordinal(registered.standard)}</dd></div>
              <div><dt>Division</dt><dd>{registered.division}</dd></div>
            </dl>

            {formError && <div className="form-banner error">{formError}</div>}

            <div className="button-container">

              <button
                type="button"
                className="btn grade-btn"
                onClick={generateGradeCard}
                disabled={loadingCard}
              >
                {loadingCard ? 'Generating...' : '🎓 Generate Grade Card'}
              </button>

              <button
                type="button"
                className="btn register-btn"
                onClick={registerAnother}
                disabled={loadingCard}
              >
                ➕ Register Another Student
              </button>

            </div>

          </div>

        </div>
      )}


      {/* ---------- Registration form ---------- */}
      {view === 'form' && (
      <div className="registration-card">

        <div className="registration-heading">
          <h2>
            Enter Student Details
          </h2>

          <p>
            Please enter the student's information and marks
          </p>
        </div>

        <div className="register-icon">
          📝
        </div>

        <form onSubmit={handleSubmit} noValidate>

          {formError && <div className="form-banner error">{formError}</div>}

          <div className="student-info-section">

            <div className="section-title">
              <h3>
                Student Information
              </h3>

              <p>
                Enter the basic details of the student
              </p>
            </div>


            <div className="student-grid">


              {/* Name */}
              <div className="form-group">

                <label htmlFor="ename">
                  Student Name
                </label>

                <div className={`input-wrapper ${errors.name ? 'has-error' : ''}`}>

                  <span className="input-icon">
                    🙍‍♂️
                  </span>

                  <input
                    type="text"
                    name="ename"
                    id="ename"
                    placeholder="Enter student name"
                    value={student.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />

                </div>

                {errors.name && <span className="field-error">{errors.name}</span>}

              </div>


              {/* Roll Number */}
              <div className="form-group">

                <label htmlFor="rollNo">
                  Roll No
                </label>

                <div className={`input-wrapper ${errors.rollNo ? 'has-error' : ''}`}>

                  <span className="input-icon">
                    🔢
                  </span>

                  <input
                    type="number"
                    name="rollNo"
                    id="rollNo"
                    placeholder="Roll No"
                    min="1"
                    value={student.rollNo}
                    onChange={(e) => updateField('rollNo', e.target.value)}
                  />

                </div>

                {errors.rollNo && <span className="field-error">{errors.rollNo}</span>}

              </div>


              {/* Standard */}
              <div className="form-group">

                <label htmlFor="standard">
                  Standard
                </label>

                <div className={`input-wrapper ${errors.standard ? 'has-error' : ''}`}>

                  <span className="input-icon">
                    🎓
                  </span>

                  <select
                    name="standard"
                    id="standard"
                    value={student.standard}
                    onChange={(e) => updateField('standard', e.target.value)}
                  >
                    <option value="" disabled>
                      Select
                    </option>

                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n}>
                        {ordinal(n)}
                      </option>
                    ))}

                  </select>

                </div>

                {errors.standard && <span className="field-error">{errors.standard}</span>}

              </div>


              {/* Division */}
              <div className="form-group">

                <label htmlFor="division">
                  Division
                </label>

                <div className={`input-wrapper ${errors.division ? 'has-error' : ''}`}>

                  <span className="input-icon">
                    🏫
                  </span>

                  <select
                    name="division"
                    id="division"
                    value={student.division}
                    onChange={(e) => updateField('division', e.target.value)}
                  >
                    <option value="" disabled>
                      Select
                    </option>

                    {['A', 'B', 'C', 'D'].map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}

                  </select>

                </div>

                {errors.division && <span className="field-error">{errors.division}</span>}

              </div>

            </div>

          </div>


          {/* Divider */}
          <div className="form-divider"></div>


          {/* Marks Section */}
          <div className="marks-section">

            <div className="marks-heading">

              <div>
                <h3>
                  📚 Marks Details
                </h3>

                <p>
                  Enter marks obtained in each subject
                </p>
              </div>

            </div>


            {/* Marks Table */}
            <table className="marks-table">

              <thead>

                <tr>

                  <th>
                    Subject Name
                  </th>

                  <th>
                    Marks Obtained
                  </th>

                  <th>
                    Maximum Marks
                  </th>

                </tr>

              </thead>


              <tbody>

                {student.marks.map((subject, index) => (
                  <tr key={subject.subjectName}>

                    <td>
                      <input
                        type="text"
                        className="subject-input"
                        value={subject.subjectName}
                        readOnly
                      />
                    </td>

                    <td>
                      <input
                        type="number"
                        className={`marks-input ${errors.marks[index] ? 'has-error' : ''}`}
                        placeholder="0"
                        min="0"
                        max={MAX_MARKS}
                        value={subject.marks}
                        onChange={(e) => updateMark(index, e.target.value)}
                      />

                      {errors.marks[index] && (
                        <span className="field-error">{errors.marks[index]}</span>
                      )}
                    </td>

                    <td>
                      <span className="max-marks">
                        {MAX_MARKS}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>


          {/* Buttons */}
          <div className="button-container">

            <button
              type="submit"
              className="btn register-btn"
              disabled={submitting}
            >
              {submitting ? 'Registering...' : '📝 Register Student'}
            </button>

          </div>

        </form>

      </div>
      )}

    </div>
  )
}

export default Register
