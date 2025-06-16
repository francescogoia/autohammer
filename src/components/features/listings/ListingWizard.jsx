import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ListingWizard() {
  //this listing scheme includes all fields needed for a listing
  const mongoose = require("mongoose");
  
  module.exports = mongoose.model("Item", itemSchema);
  const nameUpdate = (e) => {
    setName(e.target.value);
  }
  return (
    <>
    <h1 style={{ textAlign: 'center', marginTop: '2rem' }}>
        Hi from the ListingWizard! More things to come soon! Like this!
    </h1>
    <div>
      <form>
        <label>Title</label>
        <input required onChange={nameUpdate}></input>
      </form>
    </div>
   </>
  );
}
export default ListingWizard;
