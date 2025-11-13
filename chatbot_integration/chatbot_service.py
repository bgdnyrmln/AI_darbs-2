import os
from huggingface_hub import InferenceClient
from dotenv import load_dotenv

class ChatbotService:
    def __init__(self):
        # load API key
        load_dotenv()
        api_key = os.getenv("HUGGINGFACE_API_KEY")
    
        self.client = InferenceClient(token=api_key)
        self.model = "katanemo/Arch-Router-1.5B"

        # define system instruction for model
        self.system_instruction = (
            "You are a helpful customer support chatbot for an e-shop.\n"
            "STRICT RULES:\n"
            "DO NOT try to format text in markdown.\n"
            "ONLY answer questions related to the e-shop and its products.\n"
        )
        
        

    def get_chatbot_response(self, user_message, chat_history=None, products=None):
        if chat_history is None:
            chat_history = []
        
        try:
            messages = []
            system_message = self.system_instruction
            
            # add product information
            if products and len(products) > 0:
                system_message += "\n\nAvailable products in the e-shop:\n"
                for product in products:
                    system_message += f"- {product.get('name', 'N/A')}: {product.get('description', 'N/A')} (Price: €{product.get('price', 0):.2f}, Stock: {product.get('stock', 0)})\n"
            
            messages.append({
                "role": "system",
                "content": system_message
            })
            
            messages.extend(chat_history)
            
            messages.append({
                "role": "user",
                "content": user_message
            })
            
            # API call
            response = self.client.chat_completion(
                messages=messages,
                model=self.model,
                max_tokens=500,
                temperature=0.7
            )
            
            # response processing
            if response and response.choices and len(response.choices) > 0:
                response_text = response.choices[0].message.content.strip()
                return {
                    "response": response_text,
                    "success": True
                }
            else:
                return {
                    "response": "Sorry, I couldn't generate a response. Please try again.",
                    "success": False,
                    "error": "No response available from API"
                }
                
        except Exception as e:
            print(f"Error contacting Hugging Face API: {str(e)}")
            return {
                "response": "Sorry, an error occurred. Please try again later.",
                "success": False,
                "error": str(e)
            }