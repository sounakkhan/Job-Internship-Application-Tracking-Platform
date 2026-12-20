echo "Installing AWS CLI v2..."

sudo apt update
sudo apt install -y curl unzip

ARCH=$(uname -m)

if [ "$ARCH" = "x86_64" ]; then
    AWS_ARCH="x86_64"
elif [ "$ARCH" = "aarch64" ]; then
    AWS_ARCH="aarch64"
else
    echo "Unsupported architecture: $ARCH"
    exit 1
fi

cd /tmp

curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-${AWS_ARCH}.zip" -o awscliv2.zip

unzip -oq awscliv2.zip

sudo ./aws/install --update

rm -rf aws awscliv2.zip

aws --version

echo "AWS CLI v2 installed successfully."
