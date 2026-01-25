import { useState,useEffect } from 'react'
import robot from '../assets/robot.png'
import user from '../assets/user.png'
import '../App.css'
function ChatMessage({message,sender}) {
        
    const [showMsg,setShowMsg] = useState(sender !== 'robot');
    const [isTyping, setIsTyping] = useState(false);
    useEffect(()=>{
        if (sender === 'robot') {
            setIsTyping(true); // start typing indicator

            const timer = setTimeout(()=>{
                setIsTyping(false)
                setShowMsg(true)
            },500)
            return ()=> clearTimeout(timer)
        }
    },[sender])

    if (sender === 'robot' && isTyping) {
        return(
            <div className="flex items-center gap-4">
               <div className="w-24 h-24 rounded-full overflow-hidden group ">
                    <img
                      src={robot}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                </div>
                <div className='max-w-xs px-4 py-2 bg-white text-gray-800 rounded-lg rounded-bl-none shadow break-words'>
                    Typing...
                </div>
                </div>
        )
    }

    if (!showMsg) return null;
    
        return(
          
          <>
         
            { sender==="robot" &&  (
                <div className="flex items-center gap-4">
               <div className="w-24 h-24 rounded-full overflow-hidden group ">
                    <img
                      src={robot}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                </div>
                <div className='max-w-xs px-4 py-2 bg-white text-gray-800 rounded-lg rounded-bl-none shadow break-words'>
                    {message}
                </div>
                </div>
 
              
            )}
             
            {sender!=="robot" &&   (
                <div className="flex justify-end gap-4 items-center ">
                <div className='max-w-xs px-4 py-2 bg-white text-gray-800 rounded-lg rounded-bl-none shadow break-words'>
                    {message}
                </div>
                <div className="w-24 h-24 rounded-full overflow-hidden group flex">
                    <img
                      src={user}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                </div>
                </div>
            )}
          
           </>
        )
      }


export default ChatMessage