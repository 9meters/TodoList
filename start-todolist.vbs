Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "d:\vs\todolist-desktop"
Set env = WshShell.Environment("Process")
env("ELECTRON_RUN_AS_NODE") = ""
WshShell.Run """d:\vs\todolist-desktop\node_modules\electron\dist\electron.exe"" .", 0, False
