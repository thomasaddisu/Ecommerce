import { useState  } from 'react'
import ChatInput from './components/ChatInput';
import ChatMessages from './components/ChatMessages';
import './App.css'

     function App() {
        const [chatMessages,setChatMessages] = useState([{
                      message:"hello chatbot",
                      sender:"user"
                    },
                      {
                        message:"Hello! How can I help you?",
                        sender:"robot"
                    },
                    {
                      message:"can you help me to get today date",
                      sender:"user"
                    },
                    {
                      message:"Today is December 15",
                      sender:"robot"
                    }])
        

            
        return(
              <div className="h-screen flex flex-col">
                  <nav class="w-full h-14 flex items-center justify-between px-4 bg-green-600 text-white shadow">
                        
                        <div class="font-semibold text-lg">
                          ChatBot
                        </div>

                        
                        <div class="text-sm flex items-center gap-2">
                          <span class="w-2 h-2 bg-green-300 rounded-full"></span>
                           Online
                        </div>
                    </nav>

                  <ChatMessages chatMessages={chatMessages} setChatMessages={setChatMessages}/>
                  <ChatInput  chatMessages={chatMessages} setChatMessages={setChatMessages}/>
                </div>
          )
      }

export default App
