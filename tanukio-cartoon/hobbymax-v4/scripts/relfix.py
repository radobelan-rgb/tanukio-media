import bpy
bpy.ops.wm.open_mainfile(filepath='/mnt/project-files/tanukio-cartoon/assets/hobbymax_velky.blend')
bpy.ops.file.make_paths_relative()
for l in bpy.data.libraries: print('LIB',l.filepath)
for i in bpy.data.images: print('IMG',i.filepath)
bpy.ops.wm.save_mainfile()
