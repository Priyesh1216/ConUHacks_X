import base64
import os
from openai import OpenAI

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

PROMPT = (
    "Generate keywords that describe this item. "
    "Limit to physical keywords ONLY. "
    "Include: type, color, brand, material, features. "
    "Return ONLY comma-separated keywords."
)

async def generate_image_keywords(image_bytes: bytes) -> list[str]:
    image_base64 = base64.b64encode(image_bytes).decode("utf-8")

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": PROMPT},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{image_base64}"
                        },
                    },
                ],
            }
        ],
        temperature=0.001,
    )

    raw = response.choices[0].message.content
    return [k.strip() for k in raw.split(",") if k.strip()]