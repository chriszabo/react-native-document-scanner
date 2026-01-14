Android-Build für Reanimated braucht features aus java 17, die in java 18 obsolet sind -> downgraden

export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH

export ANDROID_HOME="/home/chris_work/Android/Sdk/"