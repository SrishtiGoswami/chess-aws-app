data "aws_caller_identity" "current" {}

data "archive_file" "app" {
  type             = "zip"
  source_dir       = "${path.module}/build"
  output_path      = "${path.module}/app.zip"
  output_file_mode = "0644"
}

resource "aws_cloudwatch_log_group" "app" {
  name              = "/aws/lambda/${var.name_prefix}-web"
  retention_in_days = 14
}

resource "aws_lambda_function" "app" {
  function_name    = "${var.name_prefix}-web"
  role             = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/${var.name_prefix}-lambda"
  runtime          = "nodejs22.x"
  handler          = "index.handler"
  architectures    = ["arm64"]
  memory_size      = 256
  timeout          = 5
  filename         = data.archive_file.app.output_path
  source_code_hash = data.archive_file.app.output_base64sha256
  depends_on       = [aws_cloudwatch_log_group.app]
}

resource "aws_lambda_function_url" "app" {
  function_name      = aws_lambda_function.app.function_name
  authorization_type = "NONE"
}

resource "aws_lambda_permission" "url" {
  statement_id           = "PublicFunctionUrl"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.app.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "invoke" {
  statement_id             = "PublicInvokeViaUrl"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.app.function_name
  principal                = "*"
  invoked_via_function_url = true
}
