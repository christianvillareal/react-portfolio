import React from 'react';

/*
 * Spam trap. Real visitors never see or fill this field; bots that fill every
 * input do, and the backend quietly drops their message. Read it with
 * spamFields() from src/utils/api.js.
 */
const hidden = {
  position: 'absolute',
  left: '-10000px',
  top: 'auto',
  width: 1,
  height: 1,
  overflow: 'hidden',
};

function Honeypot() {
  return (
    <div style={hidden} aria-hidden="true">
      <label>
        Leave this field empty
        <input type="text" name="botField" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export default Honeypot;
