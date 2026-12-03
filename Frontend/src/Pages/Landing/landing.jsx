import React from 'react'
import './landing.css'


function landing() {
  return (
    <>
    <div className='formCon'>
      <div className='headingCon'>
        <div className='headingicon'>👔</div>
      <div className='mainheading'>
        <h2 className='hname'>Student Management System</h2>
        <p>Manages Student Records and Generate Report Card at Once</p>
      </div>
    </div>
    <div className='welcomeCon'>
      <span className='portalname'>STUDENT PORTAL</span>
      <h2>What would you ilke to do?</h2>
      <p className='pas'>Choose an option below to manage your student information</p>
    </div>
      <div className='boxCon'>
        <a href="Register" className='addCon add-card'>
          <div className='card-icon'>
            ➕
          </div>
          <div className='card-content'>
            <h3>Add Stundent</h3>
            <p>Register New Studnet's and their Marks</p>
            <span className='card-link'>
            <p>Add the student⏩</p>
          </span>
          </div>
        </a>
        <a href="show" className='addCon add-card1'>
           <div className='card-icon'>
               👥
          </div>
          <div className='card-content'>
            <h3>Show Stundent</h3>
            <p>Register New Studnet's and their Marks</p>
            <span className='card-link'>
            <p>Show the student⏩</p>
          </span>
          </div>
        </a>
        <a href="update" className='addCon add-card2'>
         <div className='card-icon'>
         ✏️
          </div>
          <div className='card-content'>
            <h3>Update Stundent</h3>
            <p>Register New Studnet's and their Marks</p>
            <span className='card-link'>
            <p>Update the student⏩</p>
          </span>
          </div>
        </a>
        <a href="Delete" className='addCon add-card3'>
           <div className='card-icon'>
            🗑️
          </div>
          <div className='card-content'>
            <h3>Delete Stundent</h3>
            <p>Register New Studnet's and their Marks</p>
            <span className='card-link'>
            <p>Delete the student⏩</p>
          </span>
          
          </div>
        </a>
      </div>
    </div>
    </>
  )
}

export default landing