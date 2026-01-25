import { useState } from "react";
import {Chatbot} from 'supersimpledev'
import React from "react";

function ChatInput({chatMessages,setChatMessages}) {
        const [inputValue,setInputValue] = useState("")
        function saveInputText(e){
          setInputValue(e.target.value)
        }

        function send() {
          setChatMessages([
            ...chatMessages,
            {
              message:inputValue, 
              sender:"user"
            },
            {
              message:Chatbot.getResponse(inputValue),
              sender: "robot"
            }
          ])

          // const response = Chatbot.getResponse(inputValue);

          

          setInputValue("");
        }

        return(
          <>
            <div className='flex items-center gap-3 p-3 border-t bg-white'>
              <input className= "flex-1 px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              type="text" 
              placeholder="Send a message to chatbot" 
              size="30"
              onChange = {saveInputText}
              value = {inputValue}
              />
              <button 
                className="px-5 py-3 rounded-full bg-green-600 text-white font-medium hover:bg-green-700 active:scale-95 transition"
                onClick={send}
                >
                Send
                </button>
            </div>
            
          </>
          
       
        )
      }

export default ChatInput