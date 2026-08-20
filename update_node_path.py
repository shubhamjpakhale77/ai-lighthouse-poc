import winreg

NODE_PATH = r"C:\Program Files\nodejs"

with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_READ | winreg.KEY_WRITE) as key:
    try:
        path_value, value_type = winreg.QueryValueEx(key, "Path")
    except FileNotFoundError:
        path_value = ""
        value_type = winreg.REG_EXPAND_SZ

    if NODE_PATH in path_value:
        print("Node path already present in user PATH")
    else:
        new_path = f"{path_value};{NODE_PATH}" if path_value else NODE_PATH
        winreg.SetValueEx(key, "Path", 0, value_type, new_path)
        print("Updated user PATH to include Node")
        print(new_path)
