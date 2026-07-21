from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from dashscope import Generation

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str

@app.post("/chat")
async def chat(request: ChatRequest):
    print("新代码被调用了！")
    try:
        print("开始调用通义千问...")
        api_key = os.getenv("DASHSCOPE_API_KEY")
        if not api_key:
            return {"response": "API密钥未配置，请设置DASHSCOPE_API_KEY环境变量"}

        response = Generation.call(
            model="qwen-turbo",
            messages=[{"role": "user", "content": request.question}],
            result_format="message",
            stream=False,
            temperature=0.7
        )

        if response.status_code == 200:
            reply = response.output.choices[0].message.content
            return {"response": reply}
        else:
            return {"response": f"AI调用失败：{response.message}"}

    except Exception as e:
        error_msg = str(e)
        print("错误详情:", error_msg)
        return {"response": f"出错了：{error_msg}"}