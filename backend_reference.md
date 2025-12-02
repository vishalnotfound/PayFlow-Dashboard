# Python Backend Implementation Guide

Since this is a client-side environment, the app uses a **Mock Backend** (`services/mockBackend.ts`) to simulate the full functionality. 

Below is the implementation code for the real Python FastAPI backend as requested.

## Structure
```
payment-app-backend/
  app/
    main.py
    api/v1/auth.py, wallet.py
    core/config.py, security.py
    db/database.py
    models/user.py, transaction.py
```

## `db/database.py`
```python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

SQLALCHEMY_DATABASE_URL = "sqlite:///./payment_app.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

## `models/user.py`
```python
from sqlalchemy import Column, String, Float
from app.db.database import Base
import uuid

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    balance = Column(Float, default=0.0)
```

## `api/v1/wallet.py` (Atomic Transfer)
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.core.security import get_current_user

router = APIRouter()

@router.post("/transfer")
def transfer_money(
    to_username: str, 
    amount: float, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    # Start Transaction
    try:
        # Lock rows or use strict ordering to prevent deadlocks
        # Here we rely on single-thread SQLite for simplicity or SELECT FOR UPDATE in PG
        
        recipient = db.query(User).filter(User.username == to_username).first()
        if not recipient:
            raise HTTPException(status_code=404, detail="Recipient not found")
            
        if current_user.balance < amount:
            raise HTTPException(status_code=400, detail="Insufficient funds")

        # Update balances
        current_user.balance -= amount
        recipient.balance += amount
        
        # Create record
        tx = Transaction(
            sender_id=current_user.id,
            receiver_id=recipient.id,
            amount=amount,
            type="transfer"
        )
        db.add(tx)
        
        db.commit()
        db.refresh(current_user)
        return {"status": "success", "new_balance": current_user.balance}
        
    except Exception as e:
        db.rollback()
        raise e
```