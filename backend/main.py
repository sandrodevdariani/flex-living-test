import multiprocessing
import uvicorn


if __name__ == "__main__":
    cores = multiprocessing.cpu_count()
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, workers=cores, reload=True)



