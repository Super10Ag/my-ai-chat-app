import os
from dashscope import Generation

# 强制设置 API Key（测试用）
os.environ['DASHSCOPE_API_KEY'] = 'sk-ws-H.EMERIEP.4JU7.MEUCIQDW384CGY2xvKlt8YIe0wwHHbMEl4Qd6O7Wdv16u-723QIgJpChpaQUXCrqTdfstlZd49cJfLWIWCE9lBXhDF8dwOc'

print("开始调用 API...")

response = Generation.call(
    model="qwen-turbo",
    messages=[{"role": "user", "content": "你好，请用一句话介绍自己"}],
    result_format="message",
    stream=False,
    temperature=0.7
)

print("API 调用完成，状态码：", response.status_code)

if response.status_code == 200:
    print("API 调用成功！回复：", response.output.choices[0].message.content)
else:
    print("API 调用失败！错误信息：", response.message)