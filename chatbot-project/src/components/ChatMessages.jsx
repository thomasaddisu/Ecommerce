import { useEffect , useRef} from "react";
import ChatMessage from "./ChatMessage";

function ChatMessages({chatMessages}) {
        
        const chatMessagesRef = useRef(null);

        useEffect(()=>{
           const containerElem = chatMessagesRef.current
           if (containerElem) {
            setTimeout(() => {
        containerElem.scrollTop = containerElem.scrollHeight;
      }, 0);
           }
        }
        ,[chatMessages])
                    
              return(
                <>
                  <div className="flex-1 overflow-y-auto p-4"
                    ref={chatMessagesRef}>
                    {chatMessages.map((msg,index)=>(
                    <ChatMessage 
                      message={msg.message}
                      sender={msg.sender}
                      key = {index}
                    />
                  ))}
                  </div>
                </>
              )
            }

export default ChatMessages;