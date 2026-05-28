
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.server_api import ServerApi
from pymongo.errors import ConnectionFailure
from config.settings import settings
from dotenv import load_dotenv
import certifi
import os

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME")

# MongoDB Client Connection
client = AsyncIOMotorClient(
    MONGO_URL,
    tls=True,
    tlsCAFile=certifi.where(),
    server_api=ServerApi('1')
)

# Database Selection
db = client[DB_NAME]

# Collections
users_col = db["users"]
interviews_col = db["interviews"]
reports_col = db["reports"]
emotion_logs_col = db["emotion_logs"]
voice_logs_col = db["voice_logs"]
resume_col = db["resume_data"]

# MongoDB Connection Check
async def connect_db():
    try:
        await client.admin.command("ping")
        print("MongoDB Connected Successfully")
    except ConnectionFailure as e:
        print("MongoDB Connection Failed")
        print(e)