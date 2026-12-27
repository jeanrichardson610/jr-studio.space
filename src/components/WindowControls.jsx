import useWindowStore from '#store/window'
import React from 'react'

const WindowControls = ({target}) => {

  const { closeWindow, toggleMaximizeWindow } = useWindowStore();

  return (
    <div id='window-controls'>
      <button type='button' className='close' aria-label='Close window' onClick={() => closeWindow(target)} onTouchStart={(e) => {
    e.preventDefault(); // prevent double "ghost" click
    closeWindow(target);
  }}/>
      <button type='button' className='minimize' aria-label='Minimize window' onClick={() => closeWindow(target)} />
      <button type='button' className='maximize' aria-label='Toggle full screen' onClick={() => toggleMaximizeWindow(target)} />
    </div>
  )
}

export default WindowControls