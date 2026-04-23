import random

def otp_generate():
    otp = str(random.randint(100000, 999999))
    return otp