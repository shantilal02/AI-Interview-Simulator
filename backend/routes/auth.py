# from fastapi import APIRouter, HTTPException, status
# from passlib.context import CryptContext
# from models.user import UserRegister, UserLogin
# from database.db import users_col
# from utils.jwt_handler import create_access_token
# from datetime import datetime

# router = APIRouter(prefix="/api/auth", tags=["auth"])
# pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# @router.post("/register")
# async def register(user: UserRegister):
#     existing = await users_col.find_one({"email": user.email})
#     if existing:
#         raise HTTPException(status_code=400, detail="Email already registered")
    
#     hashed = pwd_context.hash(user.password)
#     new_user = {
#         "name": user.name,
#         "email": user.email,
#         "password": hashed,
#         "created_at": datetime.utcnow(),
#     }
#     result = await users_col.insert_one(new_user)
#     token = create_access_token({"sub": str(result.inserted_id)})
#     return {"access_token": token, "token_type": "bearer", "name": user.name}

# @router.post("/login")
# async def login(user: UserLogin):
#     db_user = await users_col.find_one({"email": user.email})
#     if not db_user or not pwd_context.verify(user.password, db_user["password"]):
#         raise HTTPException(status_code=401, detail="Invalid credentials")
    
#     token = create_access_token({"sub": str(db_user["_id"])})
#     return {"access_token": token, "token_type": "bearer", "name": db_user["name"]}




# from fastapi import APIRouter, HTTPException
# from passlib.context import CryptContext
# from models.user import UserRegister, UserLogin
# from database.db import users_col
# from utils.jwt_handler import create_access_token
# from datetime import datetime

# router = APIRouter(prefix="/api/auth", tags=["auth"])

# pwd_context = CryptContext(
#     schemes=["bcrypt"],
#     deprecated="auto"
# )

# @router.post("/register")
# async def register(user: UserRegister):

#     existing = await users_col.find_one({"email": user.email})

#     if existing:
#         raise HTTPException(
#             status_code=400,
#             detail="Email already registered"
#         )

#     hashed_password = pwd_context.hash(user.password)

#     new_user = {
#         "name": user.name,
#         "email": user.email,
#         "password": hashed_password,
#         "created_at": datetime.utcnow()
#     }

#     result = await users_col.insert_one(new_user)

#     token = create_access_token({
#         "sub": str(result.inserted_id)
#     })

#     return {
#         "access_token": token,
#         "token_type": "bearer",
#         "name": user.name
#     }


# @router.post("/login")
# async def login(user: UserLogin):

#     db_user = await users_col.find_one({
#         "email": user.email
#     })

#     if not db_user:
#         raise HTTPException(
#             status_code=401,
#             detail="Invalid email"
#         )

#     password_valid = pwd_context.verify(
#         user.password,
#         db_user["password"]
#     )

#     if not password_valid:
#         raise HTTPException(
#             status_code=401,
#             detail="Invalid password"
#         )

#     token = create_access_token({
#         "sub": str(db_user["_id"])
#     })

#     return {
#         "access_token": token,
#         "token_type": "bearer",
#         "name": db_user["name"]
#     }



from fastapi import APIRouter, HTTPException
from passlib.context import CryptContext
from models.user import UserRegister, UserLogin
from database.db import users_col
from utils.jwt_handler import create_access_token
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["auth"])

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


@router.post("/register")
async def register(user: UserRegister):

    existing = await users_col.find_one({
        "email": user.email
    })

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    hashed_password = pwd_context.hash(user.password)

    new_user = {
        "name": user.name,
        "email": user.email,
        "password": hashed_password,
        "created_at": datetime.utcnow()
    }

    result = await users_col.insert_one(new_user)

    token = create_access_token({
        "sub": str(result.inserted_id)
    })

    return {
        "token": token,
        "user": {
            "id": str(result.inserted_id),
            "name": user.name,
            "email": user.email
        }
    }


@router.post("/login")
async def login(user: UserLogin):

    db_user = await users_col.find_one({
        "email": user.email
    })

    if not db_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email"
        )

    password_valid = pwd_context.verify(
        user.password,
        db_user["password"]
    )

    if not password_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    token = create_access_token({
        "sub": str(db_user["_id"])
    })

    return {
        "token": token,
        "user": {
            "id": str(db_user["_id"]),
            "name": db_user["name"],
            "email": db_user["email"]
        }
    }