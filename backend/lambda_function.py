import subprocess
import json

import subprocess
import traceback

def execute_java_code(code, input_data):
    try:
        file_path = "/tmp/Main.java"

        with open(file_path, "w") as java_file:
            java_file.write(code)

        compile_result = subprocess.run(
            ["javac", file_path],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )

        if compile_result.returncode != 0:
            return compile_result.stderr.decode()

        run_result = subprocess.run(
            ["java", "-cp", "/tmp", "Main"],
            input=input_data.encode(),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=5
        )

        return run_result.stdout.decode() + run_result.stderr.decode()

    except Exception as e:
        return str(e)


def handler(event, context):
    try:
        print("EVENT RECEIVED:", event)

        # Safe body parsing
        if "body" in event and event["body"]:
            body = event["body"]
            if isinstance(body, str):
                body = json.loads(body)
        else:
            body = event

        print("PARSED BODY:", body)

        code = body.get("code", "")
        input_data = body.get("input", "")

        print("CODE RECEIVED:", code[:50])

        # TEST JAVA BEFORE FULL EXECUTION
        java_test = subprocess.run(
            ["java", "-version"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )

        print("JAVA TEST:", java_test.stderr.decode())

        # ACTUAL EXECUTION
        file_path = "/tmp/Main.java"

        with open(file_path, "w") as f:
            f.write(code)

        print("FILE WRITTEN")

        compile_result = subprocess.run(
            ["javac", file_path],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )

        print("COMPILE DONE")

        if compile_result.returncode != 0:
            return {
                "statusCode": 200,
                "body": compile_result.stderr.decode()
            }

        run_result = subprocess.run(
            ["java", "-cp", "/tmp", "Main"],
            input=input_data.encode(),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=5
        )

        print("RUN DONE")

        return {
            "statusCode": 200,
            "body": run_result.stdout.decode() + run_result.stderr.decode()
        }

    except Exception as e:
        print("ERROR:", traceback.format_exc())
        return {
            "statusCode": 500,
            "body": str(e)
        }