FROM public.ecr.aws/lambda/python:3.11

# Install Java
RUN yum install java-1.8.0-openjdk-devel -y

# Copy files to correct Lambda directory
COPY lambda_function.py ${LAMBDA_TASK_ROOT}
COPY requirements.txt ${LAMBDA_TASK_ROOT}

# Install dependencies
RUN pip install -r ${LAMBDA_TASK_ROOT}/requirements.txt

# Set handler
CMD ["lambda_function.handler"]